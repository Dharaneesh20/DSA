import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { CURRICULUM_TOPICS, getLessonBySlug, getTopicBySlug } from '../data/curriculum/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import { LessonNote } from '../models/LessonNote.js';
import { ProblemProgress } from '../models/ProblemProgress.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { createChatCompletion } from './lmStudioService.js';
import { readPersonaMarkdown, syncPersonaFromProfile } from './personaService.js';

function getLessonNoteAbsolutePath(userId: string, topicSlug: string, lessonSlug: string): string {
  if (!/^[a-fA-F0-9]{24}$/.test(userId)) {
    throw new AppError('Invalid user identifier.', 400, 'INVALID_USER_ID');
  }
  const safeTopic = path.basename(topicSlug);
  const safeLesson = path.basename(lessonSlug);
  const usersRoot = path.resolve(env.RESOLVED_STORAGE_ROOT, 'users');
  const target = path.resolve(usersRoot, userId, 'lessons', safeTopic, `${safeLesson}.md`);
  if (!target.startsWith(`${usersRoot}${path.sep}`)) {
    throw new AppError('Forbidden lesson note path.', 403, 'FORBIDDEN_PATH');
  }
  return target;
}

async function readCachedLessonNote(
  userId: string,
  topicSlug: string,
  lessonSlug: string,
) {
  const noteMeta = await LessonNote.findOne({ userId, topicSlug, lessonSlug }).lean();
  if (!noteMeta) return null;

  const absPath = getLessonNoteAbsolutePath(userId, topicSlug, lessonSlug);
  try {
    const markdown = await fs.readFile(absPath, 'utf8');
    return {
      markdown,
      knowledgeLevel: noteMeta.knowledgeLevel,
      preferredLanguage: noteMeta.preferredLanguage,
      modelUsed: noteMeta.modelUsed,
      generatedAt: noteMeta.generatedAt,
    };
  } catch {
    return null;
  }
}

export async function getAllTopicsOverviewForUser(userId: string) {
  const [historyList, problemList] = await Promise.all([
    LessonHistory.find({ userId, status: 'completed' }).lean(),
    ProblemProgress.find({ userId, status: 'completed' }).lean(),
  ]);

  const completedByTopic = new Map<string, Set<string>>();
  for (const h of historyList) {
    if (!completedByTopic.has(h.topicSlug)) {
      completedByTopic.set(h.topicSlug, new Set());
    }
    completedByTopic.get(h.topicSlug)!.add(h.lessonTitle);
  }

  const solvedByTopic = new Map<string, number>();
  for (const p of problemList) {
    solvedByTopic.set(p.topicSlug, (solvedByTopic.get(p.topicSlug) ?? 0) + 1);
  }

  return CURRICULUM_TOPICS.map((topic) => {
    const completedCount = completedByTopic.get(topic.slug)?.size ?? 0;
    const totalLessons = topic.lessons.length;
    const completionPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    return {
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      totalLessons,
      completedLessons: completedCount,
      completionPercent,
      solvedProblems: solvedByTopic.get(topic.slug) ?? 0,
    };
  });
}

export async function getTopicOverviewForUser(userId: string, topicSlug: string) {
  const topic = getTopicBySlug(topicSlug);
  if (!topic) {
    throw new AppError(`Curriculum topic "${topicSlug}" not found.`, 404, 'TOPIC_NOT_FOUND');
  }

  const [historyList, problemList] = await Promise.all([
    LessonHistory.find({ userId, topicSlug }).lean(),
    ProblemProgress.find({ userId, topicSlug, status: 'completed' }).lean(),
  ]);

  const statusByLesson = new Map<string, 'started' | 'in_progress' | 'completed'>();
  for (const h of historyList) {
    const key = h.lessonTitle;
    statusByLesson.set(key, h.status);
  }

  const lessons = topic.lessons.map((lesson) => {
    const status = statusByLesson.get(lesson.title) ?? 'not_started';
    return {
      order: lesson.order,
      slug: lesson.slug,
      title: lesson.title,
      introduction: lesson.introduction,
      problemCount: lesson.practiceProblems.length,
      status,
    };
  });

  const completedCount = lessons.filter((l) => l.status === 'completed').length;
  const completionPercent =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return {
    slug: topic.slug,
    title: topic.title,
    description: topic.description,
    totalLessons: lessons.length,
    completedLessons: completedCount,
    completionPercent,
    solvedProblems: problemList.length,
    lessons,
  };
}

export async function getLessonDetailForUser(
  userId: string,
  topicSlug: string,
  lessonSlug: string,
) {
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const { topic, lesson } = found;

  const [preferences, history, problemRows, cachedNotes] = await Promise.all([
    UserPreferences.findOne({ userId }).lean(),
    LessonHistory.findOne({ userId, topicSlug, lessonTitle: lesson.title }).lean(),
    ProblemProgress.find({ userId, topicSlug, lessonSlug }).lean(),
    readCachedLessonNote(userId, topicSlug, lessonSlug),
  ]);

  const solvedSet = new Set(
    problemRows.filter((p) => p.status === 'completed').map((p) => p.problemSlug),
  );

  const idx = topic.lessons.findIndex((l) => l.slug === lessonSlug);
  const prevLesson = idx > 0 ? topic.lessons[idx - 1] : null;
  const nextLesson = idx < topic.lessons.length - 1 ? topic.lessons[idx + 1] : null;

  return {
    topic: {
      slug: topic.slug,
      title: topic.title,
      totalLessons: topic.lessons.length,
    },
    lesson: {
      ...lesson,
      status: history?.status ?? 'not_started',
      completedAt: history?.completedAt ?? null,
      practiceProblems: lesson.practiceProblems.map((p) => ({
        ...p,
        status: solvedSet.has(p.slug) ? ('completed' as const) : ('not_started' as const),
      })),
    },
    defaultLanguage: preferences?.preferredLanguage ?? 'Python',
    personalizedNotes: cachedNotes,
    navigation: {
      previous: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
      next: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
    },
  };
}

export async function generatePersonalizedLessonNotes(params: {
  userId: string;
  username: string;
  topicSlug: string;
  lessonSlug: string;
  regenerate?: boolean;
}) {
  const { userId, username, topicSlug, lessonSlug, regenerate = false } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  if (!regenerate) {
    const cached = await readCachedLessonNote(userId, topicSlug, lessonSlug);
    if (cached) {
      return { cached: true, ...cached };
    }
  }

  const [preferences, profile, personaMd] = await Promise.all([
    UserPreferences.findOne({ userId }).lean(),
    LearningProfile.findOne({ userId }).lean(),
    readPersonaMarkdown(userId),
  ]);

  if (!preferences || !profile) {
    throw new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  const { lesson } = found;
  const mastered = profile.masteredConcepts.join(', ') || 'None yet';

  const completion = await createChatCompletion({
    messages: [
      {
        role: 'system',
        content: `You are DSA Mentor generating personalized Markdown study notes for ${username}.
Tailor the explanation to:
- Knowledge Level: ${preferences.knowledgeLevel}
- Preferred Language: ${preferences.preferredLanguage}
- Preferred Teaching Style: ${preferences.preferredExplanationStyle}
- Previously Learned Concepts: ${mastered}
- Student Persona Context: ${personaMd.slice(0, 900)}

Output clean Markdown with:
1. Intuition tailored to a ${preferences.knowledgeLevel} learner
2. Key mental model & invariants
3. ${preferences.preferredLanguage}-specific tips & pitfalls
4. Quick self-check question (with answer hidden or at the bottom)
Keep it concise, accurate, and strictly about Data Structures & Algorithms.`,
      },
      {
        role: 'user',
        content: `Generate personalized study notes for the lesson "${lesson.title}".
Lesson summary: ${lesson.introduction}
Core concept: ${lesson.conceptExplanation}
Common mistakes to address: ${lesson.commonMistakes.join('; ')}
${regenerate ? 'Note: The student requested a fresh alternative explanation.' : ''}`,
      },
    ],
    temperature: regenerate ? 0.65 : 0.4,
  });

  const absPath = getLessonNoteAbsolutePath(userId, topicSlug, lessonSlug);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, completion.content, 'utf8');

  const relPath = path.posix.join(
    'storage',
    'users',
    userId,
    'lessons',
    path.basename(topicSlug),
    `${path.basename(lessonSlug)}.md`,
  );

  const now = new Date();
  await LessonNote.findOneAndUpdate(
    { userId, topicSlug, lessonSlug },
    {
      $set: {
        filePath: relPath,
        knowledgeLevel: preferences.knowledgeLevel,
        preferredLanguage: preferences.preferredLanguage,
        modelUsed: completion.model,
        generatedAt: now,
      },
    },
    { upsert: true },
  );

  return {
    cached: false,
    markdown: completion.content,
    knowledgeLevel: preferences.knowledgeLevel,
    preferredLanguage: preferences.preferredLanguage,
    modelUsed: completion.model,
    generatedAt: now,
  };
}

export async function markLessonCompleted(params: {
  userId: string;
  username: string;
  topicSlug: string;
  lessonSlug: string;
}) {
  const { userId, username, topicSlug, lessonSlug } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const { topic, lesson } = found;
  const [preferences, profile] = await Promise.all([
    UserPreferences.findOne({ userId }).lean(),
    LearningProfile.findOne({ userId }),
  ]);

  if (!preferences || !profile) {
    throw new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  const now = new Date();
  await LessonHistory.findOneAndUpdate(
    { userId, topicSlug, lessonTitle: lesson.title },
    {
      $set: {
        topicTitle: topic.title,
        status: 'completed',
        languageUsed: preferences.preferredLanguage,
        completedAt: now,
      },
      $setOnInsert: {
        startedAt: now,
      },
    },
    { upsert: true },
  );

  const completedInTopic = await LessonHistory.countDocuments({
    userId,
    topicSlug,
    status: 'completed',
  });
  const totalCompleted = await LessonHistory.countDocuments({
    userId,
    status: 'completed',
  });

  const topicPercent = Math.min(100, Math.round((completedInTopic / topic.lessons.length) * 100));
  const topicCompleted = completedInTopic >= topic.lessons.length;

  const totalCurriculumLessons = CURRICULUM_TOPICS.reduce(
    (sum, t) => sum + t.lessons.length,
    0,
  );
  const overallPercent =
    totalCurriculumLessons > 0
      ? Math.min(100, Math.round((totalCompleted / totalCurriculumLessons) * 100))
      : 0;

  const progress = await LearningProgress.findOne({ userId });
  if (progress) {
    progress.currentTopicSlug = topic.slug;
    progress.currentTopicTitle = topic.title;
    progress.totalLessonsCompleted = totalCompleted;
    progress.overallCompletionPercent = overallPercent;

    const existingIdx = progress.topicProgress.findIndex((t) => t.topicSlug === topic.slug);
    const entry = {
      topicSlug: topic.slug,
      topicTitle: topic.title,
      status: topicCompleted ? ('completed' as const) : ('in_progress' as const),
      completionPercent: topicPercent,
      updatedAt: now,
    };
    if (existingIdx >= 0) {
      progress.topicProgress[existingIdx] = entry;
    } else {
      progress.topicProgress.push(entry);
    }
    progress.completedTopicsCount = progress.topicProgress.filter(
      (t) => t.status === 'completed',
    ).length;
    await progress.save();
  }

  if (!profile.masteredConcepts.includes(lesson.title)) {
    profile.masteredConcepts.push(lesson.title);
  }
  profile.revisionConcepts = profile.revisionConcepts.filter((c) => c !== lesson.title);
  if (profile.streakDays === 0) {
    profile.streakDays = 1;
  }
  profile.lastActiveDate = now;
  await profile.save();

  await syncPersonaFromProfile({
    userId,
    username,
    knowledgeLevel: preferences.knowledgeLevel,
    preferredLanguage: preferences.preferredLanguage,
    preferredExplanationStyle: preferences.preferredExplanationStyle,
    explanationDepth: preferences.explanationDepth,
    learningSpeed: profile.learningSpeed,
    masteredConcepts: profile.masteredConcepts,
    weakConcepts: profile.revisionConcepts,
    mistakes: profile.commonMistakes,
    historyEntry: `Completed "${lesson.title}" (${topic.title}).`,
    recommendations: [
      topicCompleted
        ? `Arrays module completed! Ready for the next data structure.`
        : `Continue to the next lesson in ${topic.title}.`,
    ],
  });

  return {
    ok: true,
    lessonSlug,
    status: 'completed' as const,
    completedLessonsInTopic: completedInTopic,
    topicCompletionPercent: topicPercent,
  };
}

export async function toggleProblemCompletion(params: {
  userId: string;
  topicSlug: string;
  lessonSlug: string;
  problemSlug: string;
  completed: boolean;
}) {
  const { userId, topicSlug, lessonSlug, problemSlug, completed } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const problemExists = found.lesson.practiceProblems.some((p) => p.slug === problemSlug);
  if (!problemExists) {
    throw new AppError(`Problem "${problemSlug}" not found in lesson.`, 404, 'PROBLEM_NOT_FOUND');
  }

  const status = completed ? 'completed' : 'not_started';
  await ProblemProgress.findOneAndUpdate(
    { userId, topicSlug, problemSlug },
    {
      $set: {
        lessonSlug,
        status,
        completedAt: completed ? new Date() : null,
      },
    },
    { upsert: true },
  );

  const totalProblemsSolved = await ProblemProgress.countDocuments({
    userId,
    status: 'completed',
  });

  await LearningProgress.findOneAndUpdate(
    { userId },
    { $set: { totalProblemsSolved } },
  );

  return {
    ok: true,
    problemSlug,
    status,
    totalProblemsSolved,
  };
}
