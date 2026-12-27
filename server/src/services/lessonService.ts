import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import type { KnowledgeLevel, ProgrammingLanguage } from '../constants/learning.js';
import {
  CURRICULUM_CATEGORIES,
  FULL_TOPIC_CATALOG,
} from '../data/curriculum/categories.js';
import {
  CURRICULUM_TOPICS,
  getLessonBySlug,
  getTopicBySlug,
} from '../data/curriculum/index.js';
import { buildStructuredLessonDocument } from '../data/curriculum/lessonBuilder.js';
import {
  stripCrossLanguageSentences,
  validateLanguagePurity,
} from '../data/curriculum/languagePurity.js';
import {
  aiStructuredNotesSchema,
  isValidStructuredNotes,
  LESSON_SCHEMA_VERSION,
  normalizeRawLessonText,
  parseMarkdownToBlocks,
  serializeStructuredNotesToMarkdown,
  type AiStructuredNotes,
} from '../data/curriculum/structuredSchema.js';
import { UNIVERSAL_SECTIONS } from '../data/curriculum/types.js';
import { AppError } from '../middleware/errorHandler.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import { LessonNote } from '../models/LessonNote.js';
import { ProblemProgress } from '../models/ProblemProgress.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { generateExecutionTrace } from './dryRunEngine.js';
import { createChatCompletion } from './lmStudioService.js';
import { readPersonaMarkdown, syncPersonaFromProfile } from './personaService.js';

export type AiLessonMode =
  | 'default'
  | 'explain-differently'
  | 'another-example'
  | 'dry-run'
  | 'explain-complexity'
  | 'simplify'
  | 'advanced'
  | 'practice-questions';

function toLanguageFileSlug(language: ProgrammingLanguage): string {
  switch (language) {
    case 'C++':
      return 'cpp';
    case 'C#':
      return 'csharp';
    default:
      return language.toLowerCase();
  }
}

function getLessonNoteAbsolutePath(
  userId: string,
  topicSlug: string,
  lessonSlug: string,
  knowledgeLevel?: KnowledgeLevel,
  preferredLanguage?: ProgrammingLanguage,
): string {
  if (!/^[a-fA-F0-9]{24}$/.test(userId)) {
    throw new AppError('Invalid user identifier.', 400, 'INVALID_USER_ID');
  }
  const safeTopic = path.basename(topicSlug);
  const safeLesson = path.basename(lessonSlug);
  const levelSuffix = knowledgeLevel ? `.${knowledgeLevel.toLowerCase()}` : '';
  const langSuffix = preferredLanguage ? `.${toLanguageFileSlug(preferredLanguage)}` : '';
  const usersRoot = path.resolve(env.RESOLVED_STORAGE_ROOT, 'users');
  const target = path.resolve(
    usersRoot,
    userId,
    'lessons',
    safeTopic,
    `${safeLesson}${levelSuffix}${langSuffix}.md`,
  );
  if (!target.startsWith(`${usersRoot}${path.sep}`)) {
    throw new AppError('Forbidden lesson note path.', 403, 'FORBIDDEN_PATH');
  }
  return target;
}

function buildStructuredNotesFromAiOutput(params: {
  rawOutput: string;
  lessonTitle: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
}): AiStructuredNotes {
  const { rawOutput, lessonTitle, knowledgeLevel, preferredLanguage } = params;
  const trimmed = rawOutput.trim();

  // Attempt strict JSON parse (strip optional ```json ... ``` wrapper)
  const jsonCandidate = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (jsonCandidate.startsWith('{')) {
    try {
      const parsedJson = JSON.parse(jsonCandidate);
      const validated = aiStructuredNotesSchema.safeParse({
        ...parsedJson,
        schemaVersion: LESSON_SCHEMA_VERSION,
        knowledgeLevel,
        preferredLanguage,
      });
      if (validated.success) {
        return validated.data;
      }
    } catch {
      // Fall back to deterministic Markdown-to-blocks parser below
    }
  }

  const blocks = parseMarkdownToBlocks(trimmed);
  return {
    schemaVersion: LESSON_SCHEMA_VERSION,
    title: `${lessonTitle} — ${knowledgeLevel} Study Notes`,
    knowledgeLevel,
    preferredLanguage,
    sections: [
      {
        id: 'ai-study-notes',
        order: 1,
        title: `${knowledgeLevel} Study Notes (${preferredLanguage})`,
        blocks,
      },
    ],
  };
}

async function readCachedLessonNote(
  userId: string,
  topicSlug: string,
  lessonSlug: string,
  knowledgeLevel: KnowledgeLevel,
  preferredLanguage: ProgrammingLanguage,
) {
  const noteMeta =
    (await LessonNote.findOne({
      userId,
      topicSlug,
      lessonSlug,
      knowledgeLevel,
      preferredLanguage,
    }).lean()) ??
    (await LessonNote.findOne({ userId, topicSlug, lessonSlug, knowledgeLevel }).lean());
  if (
    !noteMeta ||
    noteMeta.knowledgeLevel !== knowledgeLevel ||
    noteMeta.preferredLanguage !== preferredLanguage
  ) {
    return null;
  }

  if (isValidStructuredNotes(noteMeta.structuredContent)) {
    const markdown = serializeStructuredNotesToMarkdown(noteMeta.structuredContent);
    const purity = validateLanguagePurity(markdown, preferredLanguage);
    if (!purity.valid) return null;
    return {
      markdown,
      structuredContent: noteMeta.structuredContent,
      knowledgeLevel: noteMeta.knowledgeLevel,
      preferredLanguage: noteMeta.preferredLanguage,
      modelUsed: noteMeta.modelUsed,
      generatedAt: noteMeta.generatedAt,
    };
  }

  const absPaths = [
    getLessonNoteAbsolutePath(userId, topicSlug, lessonSlug, knowledgeLevel, preferredLanguage),
    getLessonNoteAbsolutePath(userId, topicSlug, lessonSlug, knowledgeLevel),
    getLessonNoteAbsolutePath(userId, topicSlug, lessonSlug),
  ];

  for (const absPath of absPaths) {
    try {
      const raw = await fs.readFile(absPath, 'utf8');
      const cleaned = normalizeRawLessonText(raw);
      if (!validateLanguagePurity(cleaned, preferredLanguage).valid) {
        continue;
      }
      const structuredContent = buildStructuredNotesFromAiOutput({
        rawOutput: cleaned,
        lessonTitle: lessonSlug,
        knowledgeLevel: noteMeta.knowledgeLevel,
        preferredLanguage: noteMeta.preferredLanguage,
      });
      return {
        markdown: serializeStructuredNotesToMarkdown(structuredContent),
        structuredContent,
        knowledgeLevel: noteMeta.knowledgeLevel,
        preferredLanguage: noteMeta.preferredLanguage,
        modelUsed: noteMeta.modelUsed,
        generatedAt: noteMeta.generatedAt,
      };
    } catch {
      // Try next fallback path
    }
  }
  return null;
}

export async function getCurriculumCatalogForUser(userId: string) {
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

  const completedTopicSlugs = new Set<string>();
  for (const topic of CURRICULUM_TOPICS) {
    const done = completedByTopic.get(topic.slug)?.size ?? 0;
    if (topic.lessons.length > 0 && done >= topic.lessons.length) {
      completedTopicSlugs.add(topic.slug);
    }
  }

  const topics = FULL_TOPIC_CATALOG.map((meta) => {
    const impl = getTopicBySlug(meta.slug);
    const totalLessons = impl ? impl.lessons.length : 0;
    const completedLessons = impl ? (completedByTopic.get(meta.slug)?.size ?? 0) : 0;
    const completionPercent =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const prerequisitesMet = meta.prerequisites.every((p) => completedTopicSlugs.has(p));

    return {
      ...meta,
      totalLessons,
      completedLessons,
      completionPercent,
      solvedProblems: solvedByTopic.get(meta.slug) ?? 0,
      unlocked: meta.implemented && (meta.prerequisites.length === 0 || prerequisitesMet),
    };
  });

  return {
    categories: CURRICULUM_CATEGORIES,
    topics,
  };
}

export async function getAllTopicsOverviewForUser(userId: string) {
  const catalog = await getCurriculumCatalogForUser(userId);
  return catalog.topics.filter((t) => t.implemented);
}

export async function getTopicOverviewForUser(userId: string, topicSlug: string) {
  const topic = getTopicBySlug(topicSlug);
  if (!topic) {
    throw new AppError(`Curriculum topic "${topicSlug}" not found or not yet unlocked.`, 404, 'TOPIC_NOT_FOUND');
  }

  const [historyList, problemList] = await Promise.all([
    LessonHistory.find({ userId, topicSlug }).lean(),
    ProblemProgress.find({ userId, topicSlug, status: 'completed' }).lean(),
  ]);

  const historyByLesson = new Map(historyList.map((h) => [h.lessonTitle, h]));

  const lessons = topic.lessons.map((lesson) => {
    const hist = historyByLesson.get(lesson.title);
    const completedSections = hist?.completedSections ?? [];
    return {
      order: lesson.order,
      slug: lesson.slug,
      title: lesson.title,
      introduction: lesson.introduction,
      problemCount: lesson.practiceProblems.length,
      status: hist?.status ?? ('not_started' as const),
      completedSectionsCount: completedSections.length,
      totalSectionsCount: UNIVERSAL_SECTIONS.length,
      lastSectionId: hist?.lastSectionId ?? null,
      assessmentPassed: hist?.assessmentPassed ?? null,
    };
  });

  const completedCount = lessons.filter((l) => l.status === 'completed').length;
  const completionPercent =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return {
    slug: topic.slug,
    title: topic.title,
    description: topic.description,
    learningObjectives: topic.learningObjectives ?? [],
    prerequisites: topic.prerequisites ?? [],
    estimatedHours: topic.estimatedHours ?? 8,
    estimatedEffortNote: 'Estimated learning effort (varies by prior experience and pace).',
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
  requestedLevel?: KnowledgeLevel,
  requestedLanguage?: ProgrammingLanguage,
) {
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const { topic, lesson } = found;

  const [preferences, history, problemRows] = await Promise.all([
    UserPreferences.findOne({ userId }).lean(),
    LessonHistory.findOne({ userId, topicSlug, lessonTitle: lesson.title }).lean(),
    ProblemProgress.find({ userId, topicSlug, lessonSlug }).lean(),
  ]);

  const knowledgeLevel = requestedLevel ?? preferences?.knowledgeLevel ?? 'Beginner';
  const defaultLanguage = requestedLanguage ?? preferences?.preferredLanguage ?? 'Python';
  const cachedNotes = await readCachedLessonNote(
    userId,
    topicSlug,
    lessonSlug,
    knowledgeLevel,
    defaultLanguage,
  );
  const structuredLesson = buildStructuredLessonDocument({
    topic,
    lesson,
    knowledgeLevel,
    preferredLanguage: defaultLanguage,
  });

  const problemMap = new Map(problemRows.map((p) => [p.problemSlug, p]));

  const idx = topic.lessons.findIndex((l) => l.slug === lessonSlug);
  const prevLesson = idx > 0 ? topic.lessons[idx - 1] : null;
  const nextLesson = idx < topic.lessons.length - 1 ? topic.lessons[idx + 1] : null;

  const dryRunTrace = lesson.dryRunAlgorithm
    ? generateExecutionTrace({ algorithm: lesson.dryRunAlgorithm })
    : null;

  return {
    topic: {
      slug: topic.slug,
      title: topic.title,
      totalLessons: topic.lessons.length,
    },
    universalSections: UNIVERSAL_SECTIONS,
    knowledgeLevel,
    defaultLanguage,
    structuredLesson,
    lesson: {
      ...lesson,
      conceptExplanation:
        stripCrossLanguageSentences(lesson.conceptExplanation, defaultLanguage) ||
        lesson.conceptExplanation,
      internalWorking:
        stripCrossLanguageSentences(lesson.internalWorking, defaultLanguage) ||
        lesson.internalWorking,
      status: history?.status ?? 'not_started',
      completedAt: history?.completedAt ?? null,
      completedSections: history?.completedSections ?? [],
      lastSectionId: history?.lastSectionId ?? null,
      assessmentScore: history?.assessmentScore ?? null,
      assessmentPassed: history?.assessmentPassed ?? null,
      revisionStatus: history?.revisionStatus ?? 'none',
      practiceProblems: lesson.practiceProblems.map((p) => {
        const row = problemMap.get(p.slug);
        return {
          ...p,
          status: row?.status ?? ('not_started' as const),
          notes: row?.notes ?? '',
        };
      }),
    },
    dryRunTrace,
    personalizedNotes: cachedNotes,
    navigation: {
      previous: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
      next: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
    },
  };
}

export async function updateSectionProgress(params: {
  userId: string;
  topicSlug: string;
  lessonSlug: string;
  sectionId: string;
  completed: boolean;
}) {
  const { userId, topicSlug, lessonSlug, sectionId, completed } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }
  const validSection = UNIVERSAL_SECTIONS.some((s) => s.id === sectionId);
  if (!validSection) {
    throw new AppError(`Invalid section "${sectionId}".`, 400, 'INVALID_SECTION');
  }

  const preferences = await UserPreferences.findOne({ userId }).lean();
  const lang = preferences?.preferredLanguage ?? 'Python';

  const existing = await LessonHistory.findOne({
    userId,
    topicSlug,
    lessonTitle: found.lesson.title,
  });

  const currentSections = new Set(existing?.completedSections ?? []);
  if (completed) {
    currentSections.add(sectionId);
  } else {
    currentSections.delete(sectionId);
  }

  const updated = await LessonHistory.findOneAndUpdate(
    { userId, topicSlug, lessonTitle: found.lesson.title },
    {
      $set: {
        topicTitle: found.topic.title,
        completedSections: Array.from(currentSections),
        lastSectionId: sectionId,
        languageUsed: lang,
        ...(existing?.status === 'completed' ? {} : { status: 'in_progress' }),
      },
      $setOnInsert: {
        startedAt: new Date(),
      },
    },
    { upsert: true, new: true },
  );

  return {
    ok: true,
    completedSections: updated.completedSections,
    lastSectionId: updated.lastSectionId,
    status: updated.status,
  };
}

export async function submitLessonAssessment(params: {
  userId: string;
  topicSlug: string;
  lessonSlug: string;
  answers: Record<string, number>;
}) {
  const { userId, topicSlug, lessonSlug, answers } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const questions = found.lesson.assessment;
  let correctCount = 0;
  const results = questions.map((q) => {
    const selected = answers[q.id];
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      selectedIndex: selected ?? null,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const scorePercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 100;
  const passed = scorePercent >= 70;

  const preferences = await UserPreferences.findOne({ userId }).lean();
  await LessonHistory.findOneAndUpdate(
    { userId, topicSlug, lessonTitle: found.lesson.title },
    {
      $set: {
        topicTitle: found.topic.title,
        assessmentScore: scorePercent,
        assessmentPassed: passed,
        revisionStatus: passed ? 'reviewed' : 'needed',
        languageUsed: preferences?.preferredLanguage ?? 'Python',
      },
      $addToSet: { completedSections: 'knowledge-assessment' },
      $setOnInsert: { startedAt: new Date(), status: 'in_progress' },
    },
    { upsert: true },
  );

  return {
    ok: true,
    scorePercent,
    passed,
    correctCount,
    totalQuestions: questions.length,
    results,
  };
}

const MODE_INSTRUCTIONS: Record<AiLessonMode, string> = {
  default:
    'Generate structured Markdown study notes with intuition, key invariants, language-specific pitfalls, and a self-check question.',
  'explain-differently':
    'Explain this concept using a completely fresh perspective and new mental model.',
  'another-example':
    'Provide a brand-new worked numerical example with step-by-step state transitions.',
  'dry-run':
    'Walk through a concrete dry run line by line showing variable and array values at every step.',
  'explain-complexity':
    'Break down best, average, worst time complexity and auxiliary/total space complexity with loop and memory reasoning.',
  simplify:
    'Simplify the explanation into plain, beginner-friendly language with a real-world analogy.',
  advanced:
    'Provide an interview-grade deep dive covering edge cases, hardware cache effects, and optimal trade-offs.',
  'practice-questions':
    'Generate 2 targeted DSA check questions (with hidden/bottom answers) tailored to this lesson.',
};

export async function generatePersonalizedLessonNotes(params: {
  userId: string;
  username: string;
  topicSlug: string;
  lessonSlug: string;
  regenerate?: boolean;
  mode?: AiLessonMode;
  knowledgeLevel?: KnowledgeLevel;
  preferredLanguage?: ProgrammingLanguage;
}) {
  const {
    userId,
    username,
    topicSlug,
    lessonSlug,
    regenerate = false,
    mode = 'default',
  } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const [preferences, profile, personaMd] = await Promise.all([
    UserPreferences.findOne({ userId }).lean(),
    LearningProfile.findOne({ userId }).lean(),
    readPersonaMarkdown(userId),
  ]);

  if (!preferences || !profile) {
    throw new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  const targetLevel = params.knowledgeLevel ?? preferences.knowledgeLevel;
  const targetLanguage = params.preferredLanguage ?? preferences.preferredLanguage;

  if (!regenerate && mode === 'default') {
    const cached = await readCachedLessonNote(
      userId,
      topicSlug,
      lessonSlug,
      targetLevel,
      targetLanguage,
    );
    if (cached) {
      return { cached: true, ...cached };
    }
  }

  const { lesson } = found;
  const mastered = profile.masteredConcepts.join(', ') || 'None yet';

  const systemPrompt = `You are DSA Mentor generating structured, progressive study notes for ${username}.
Return ONLY valid JSON (no markdown wrapper) matching this exact structure:
{
  "schemaVersion": 2,
  "title": "Lesson Title",
  "knowledgeLevel": "${targetLevel}",
  "preferredLanguage": "${targetLanguage}",
  "sections": [
    {
      "id": "intuition",
      "order": 1,
      "title": "Intuition & Core Model",
      "blocks": [
        { "type": "paragraph", "text": "..." },
        { "type": "bullet_list", "items": ["...", "..."] },
        { "type": "code", "language": "${targetLanguage}", "code": "..." },
        { "type": "callout", "variant": "tip", "title": "Key Invariant", "text": "..." }
      ]
    }
  ]
}
Allowed block types: "paragraph", "heading" (level 2|3|4), "bullet_list", "numbered_list", "code", "callout" (variant: info|tip|warning|mistake), "table", "math" (latex), "diagram" (diagramType: "mermaid", source).
Strict Educational & Language Rules:
1. Teach EXCLUSIVELY in ${targetLanguage}. All syntax, types, standard library classes, memory behavior, and code examples MUST be valid ${targetLanguage}.
2. NEVER mention, compare, or show syntax from any other programming language (no cross-language comparisons).
3. Tailor strictly to Knowledge Level: ${targetLevel} ONLY. Never include or concatenate other levels.
4. Teach progressively: simple intuition -> why it is needed -> how it works in ${targetLanguage} -> practical example -> step-by-step walkthrough -> complexity -> common mistakes.
5. Do not artificially dump ASCII/UTF-8/UTF-16/emoji encoding trivia unless directly relevant to ${targetLevel} depth.
6. Never emit UI button text like "PreviousPlayNextReset" or concatenated headings.
- Prerequisites: ${lesson.prerequisites.join(', ') || 'None'}
- Mastered Concepts: ${mastered}
- Teaching Style: ${preferences.preferredExplanationStyle}
- Persona Context: ${personaMd.slice(0, 700)}

Instruction Mode (${mode}): ${MODE_INSTRUCTIONS[mode]}`;

  const userPrompt = `Lesson: "${lesson.title}"
Summary: ${lesson.introduction}
Core Concept: ${stripCrossLanguageSentences(lesson.conceptExplanation, targetLanguage)}
Reference ${targetLanguage} Code:
${lesson.codeExamples[targetLanguage]}`;

  let completion = await createChatCompletion({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: regenerate || mode !== 'default' ? 0.55 : 0.3,
  });

  let structuredContent = buildStructuredNotesFromAiOutput({
    rawOutput: completion.content,
    lessonTitle: lesson.title,
    knowledgeLevel: targetLevel,
    preferredLanguage: targetLanguage,
  });
  let markdown = serializeStructuredNotesToMarkdown(structuredContent);
  let purity = validateLanguagePurity(markdown, targetLanguage);

  // Controlled retry if LM Studio leaked another programming language
  if (!purity.valid) {
    completion = await createChatCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
        { role: 'assistant', content: completion.content },
        {
          role: 'user',
          content: `Your previous response violated language purity for ${targetLanguage}: ${purity.violations.join('; ')}. Regenerate the JSON using ONLY ${targetLanguage} with zero references to other languages.`,
        },
      ],
      temperature: 0.2,
    });
    structuredContent = buildStructuredNotesFromAiOutput({
      rawOutput: completion.content,
      lessonTitle: lesson.title,
      knowledgeLevel: targetLevel,
      preferredLanguage: targetLanguage,
    });
    markdown = serializeStructuredNotesToMarkdown(structuredContent);
    purity = validateLanguagePurity(markdown, targetLanguage);
    if (!purity.valid) {
      throw new AppError(
        `AI output failed ${targetLanguage} language-purity validation: ${purity.violations[0]}`,
        422,
        'AI_LANGUAGE_PURITY_ERROR',
      );
    }
  }

  const langSlug = toLanguageFileSlug(targetLanguage);
  const absPath = getLessonNoteAbsolutePath(
    userId,
    topicSlug,
    lessonSlug,
    targetLevel,
    targetLanguage,
  );
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, markdown, 'utf8');

  const relPath = path.posix.join(
    'storage',
    'users',
    userId,
    'lessons',
    path.basename(topicSlug),
    `${path.basename(lessonSlug)}.${targetLevel.toLowerCase()}.${langSlug}.md`,
  );

  const now = new Date();
  await LessonNote.findOneAndUpdate(
    { userId, topicSlug, lessonSlug, knowledgeLevel: targetLevel, preferredLanguage: targetLanguage },
    {
      $set: {
        filePath: relPath,
        schemaVersion: LESSON_SCHEMA_VERSION,
        knowledgeLevel: targetLevel,
        preferredLanguage: targetLanguage,
        structuredContent,
        modelUsed: completion.model,
        generatedAt: now,
      },
    },
    { upsert: true },
  );

  return {
    cached: false,
    markdown,
    structuredContent,
    knowledgeLevel: targetLevel,
    preferredLanguage: targetLanguage,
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
        ? `${topic.title} completed! Ready for the next DSA topic.`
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
  completed?: boolean;
  notes?: string;
}) {
  const { userId, topicSlug, lessonSlug, problemSlug, completed, notes } = params;
  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }

  const problemExists = found.lesson.practiceProblems.some((p) => p.slug === problemSlug);
  if (!problemExists) {
    throw new AppError(`Problem "${problemSlug}" not found in lesson.`, 404, 'PROBLEM_NOT_FOUND');
  }

  const setFields: Record<string, unknown> = { lessonSlug };
  if (completed !== undefined) {
    setFields.status = completed ? 'completed' : 'not_started';
    setFields.completedAt = completed ? new Date() : null;
  }
  if (notes !== undefined) {
    setFields.notes = notes;
  }

  const updated = await ProblemProgress.findOneAndUpdate(
    { userId, topicSlug, problemSlug },
    { $set: setFields },
    { upsert: true, new: true },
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
    status: updated.status,
    notes: updated.notes,
    totalProblemsSolved,
  };
}

export async function getAllPracticeProblemsForUser(userId: string) {
  const rows = await ProblemProgress.find({ userId }).lean();
  const byKey = new Map(rows.map((r) => [`${r.topicSlug}:${r.problemSlug}`, r]));

  const items = [];
  for (const topic of CURRICULUM_TOPICS) {
    for (const lesson of topic.lessons) {
      for (const prob of lesson.practiceProblems) {
        const row = byKey.get(`${topic.slug}:${prob.slug}`);
        items.push({
          topicSlug: topic.slug,
          topicTitle: topic.title,
          lessonSlug: lesson.slug,
          lessonTitle: lesson.title,
          ...prob,
          status: row?.status ?? ('not_started' as const),
          attemptsCount: row?.attemptsCount ?? 0,
          failedAttemptsCount: row?.failedAttemptsCount ?? 0,
          notes: row?.notes ?? '',
        });
      }
    }
  }

  return items;
}
