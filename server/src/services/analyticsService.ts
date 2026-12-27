import { findLessonAcrossCurriculum, getLessonBySlug } from '../data/curriculum/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import { PerformanceEvent } from '../models/PerformanceEvent.js';
import { ProblemProgress } from '../models/ProblemProgress.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { syncPersonaFromProfile } from './personaService.js';

const REPEATED_MISTAKE_THRESHOLD = 2;

export interface AdaptiveRecommendation {
  id: string;
  type: 'revision' | 'challenge' | 'methodology';
  title: string;
  reason: string;
  actionLabel: string;
  actionPath: string;
  suggestedStrategy?: 'code-first';
}

export async function recordStudyTime(params: {
  userId: string;
  topicSlug: string;
  lessonSlug: string;
  durationMinutes: number;
}) {
  const { userId, topicSlug, lessonSlug, durationMinutes } = params;
  const minutes = Math.max(1, Math.min(240, Math.round(durationMinutes)));
  const found = getLessonBySlug(topicSlug, lessonSlug);

  await Promise.all([
    PerformanceEvent.create({
      userId,
      eventType: 'study_session',
      topicSlug,
      lessonSlug,
      durationMinutes: minutes,
    }),
    LearningProfile.findOneAndUpdate(
      { userId },
      { $inc: { totalMinutesSpent: minutes }, $set: { lastActiveDate: new Date() } },
    ),
    found
      ? LessonHistory.findOneAndUpdate(
          { userId, topicSlug, lessonTitle: found.lesson.title },
          { $inc: { durationMinutes: minutes } },
        )
      : Promise.resolve(),
  ]);

  return { ok: true, addedMinutes: minutes };
}

export async function recordProblemAttempt(params: {
  userId: string;
  username: string;
  topicSlug: string;
  lessonSlug: string;
  problemSlug: string;
  passed: boolean;
  durationMinutes: number;
  mistakeTag?: string;
}) {
  const {
    userId,
    username,
    topicSlug,
    lessonSlug,
    problemSlug,
    passed,
    durationMinutes,
    mistakeTag,
  } = params;

  const found = getLessonBySlug(topicSlug, lessonSlug);
  if (!found) {
    throw new AppError(`Lesson "${lessonSlug}" not found.`, 404, 'LESSON_NOT_FOUND');
  }
  const problem = found.lesson.practiceProblems.find((p) => p.slug === problemSlug);
  if (!problem) {
    throw new AppError(`Problem "${problemSlug}" not found.`, 404, 'PROBLEM_NOT_FOUND');
  }

  const now = new Date();
  const minutes = Math.max(1, Math.min(240, Math.round(durationMinutes)));

  const existing = await ProblemProgress.findOne({ userId, topicSlug, problemSlug });
  const nextStatus = passed || existing?.status === 'completed' ? 'completed' : 'not_started';

  await ProblemProgress.findOneAndUpdate(
    { userId, topicSlug, problemSlug },
    {
      $set: {
        lessonSlug,
        status: nextStatus,
        lastAttemptAt: now,
        ...(passed && !existing?.completedAt ? { completedAt: now } : {}),
      },
      $inc: {
        attemptsCount: 1,
        failedAttemptsCount: passed ? 0 : 1,
        totalTimeMinutes: minutes,
      },
    },
    { upsert: true },
  );

  await PerformanceEvent.create({
    userId,
    eventType: 'problem_attempt',
    topicSlug,
    lessonSlug,
    problemSlug,
    passed,
    durationMinutes: minutes,
    mistakeTag: !passed && mistakeTag ? mistakeTag.trim() : null,
  });

  const [totalSolved, profile, preferences] = await Promise.all([
    ProblemProgress.countDocuments({ userId, status: 'completed' }),
    LearningProfile.findOne({ userId }),
    UserPreferences.findOne({ userId }).lean(),
  ]);

  await LearningProgress.findOneAndUpdate({ userId }, { $set: { totalProblemsSolved: totalSolved } });

  if (profile && preferences) {
    profile.totalMinutesSpent += minutes;
    profile.lastActiveDate = now;

    let historyNote = passed
      ? `Solved "${problem.title}" (${found.lesson.title}) in ${minutes}m.`
      : `Failed attempt on "${problem.title}" (${found.lesson.title}).`;

    // Only record permanent mistake/revision flags after repeated evidence (>= 2)
    if (!passed && mistakeTag?.trim()) {
      const cleanTag = mistakeTag.trim();
      const stat = profile.mistakeStats.find(
        (m) => m.tag.toLowerCase() === cleanTag.toLowerCase() && m.lessonSlug === lessonSlug,
      );
      if (stat) {
        stat.count += 1;
        stat.lastOccurredAt = now;
        if (stat.count >= REPEATED_MISTAKE_THRESHOLD) {
          if (!profile.commonMistakes.includes(cleanTag)) {
            profile.commonMistakes.push(cleanTag);
          }
          if (!profile.revisionConcepts.includes(found.lesson.title)) {
            profile.revisionConcepts.push(found.lesson.title);
          }
          historyNote = `Repeated mistake "${cleanTag}" in ${found.lesson.title}; flagged for revision.`;
        }
      } else {
        profile.mistakeStats.push({
          tag: cleanTag,
          lessonSlug,
          count: 1,
          lastOccurredAt: now,
        });
      }
    }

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
      historyEntry: historyNote,
      recommendations:
        profile.revisionConcepts.length > 0
          ? [`Revise: ${profile.revisionConcepts.join(', ')}.`]
          : [`Continue progressing through ${found.topic.title}.`],
    });
  }

  return {
    ok: true,
    problemSlug,
    passed,
    totalProblemsSolved: totalSolved,
  };
}

export async function getStudentLearningAnalytics(userId: string) {
  const [profile, progress, preferences, problemRows, events] = await Promise.all([
    LearningProfile.findOne({ userId }).lean(),
    LearningProgress.findOne({ userId }).lean(),
    UserPreferences.findOne({ userId }).lean(),
    ProblemProgress.find({ userId }).lean(),
    PerformanceEvent.find({ userId }).sort({ createdAt: 1 }).limit(100).lean(),
  ]);

  if (!profile || !progress || !preferences) {
    throw new AppError('Student learning profile not found.', 404, 'PROFILE_NOT_FOUND');
  }

  const totalAttempts = problemRows.reduce((acc, p) => acc + (p.attemptsCount || 0), 0);
  const failedAttempts = problemRows.reduce((acc, p) => acc + (p.failedAttemptsCount || 0), 0);
  const solvedAttempts = Math.max(0, totalAttempts - failedAttempts);
  const overallAccuracyPercent =
    totalAttempts > 0 ? Math.round((solvedAttempts / totalAttempts) * 100) : null;

  // Topic/lesson-wise accuracy across all curriculum topics
  const lessonMap = new Map<
    string,
    {
      topicSlug: string;
      lessonSlug: string;
      lessonTitle: string;
      attempts: number;
      solved: number;
      failed: number;
    }
  >();

  for (const row of problemRows) {
    if (row.attemptsCount === 0 && row.status !== 'completed') continue;
    const found = findLessonAcrossCurriculum(row.lessonSlug);
    const title = found?.lesson.title ?? row.lessonSlug;
    const topicSlug = found?.topic.slug ?? row.topicSlug;
    const existing = lessonMap.get(row.lessonSlug) ?? {
      topicSlug,
      lessonSlug: row.lessonSlug,
      lessonTitle: title,
      attempts: 0,
      solved: 0,
      failed: 0,
    };
    const attempts = row.attemptsCount > 0 ? row.attemptsCount : row.status === 'completed' ? 1 : 0;
    const failed = row.failedAttemptsCount || 0;
    existing.attempts += attempts;
    existing.failed += failed;
    existing.solved += Math.max(0, attempts - failed);
    lessonMap.set(row.lessonSlug, existing);
  }

  const topicAccuracy = Array.from(lessonMap.values()).map((item) => ({
    ...item,
    accuracyPercent: item.attempts > 0 ? Math.round((item.solved / item.attempts) * 100) : 0,
  }));

  const repeatedMistakes = (profile.mistakeStats ?? []).filter(
    (m) => m.count >= REPEATED_MISTAKE_THRESHOLD,
  );

  // Improvement over time from real PerformanceEvents
  const attemptEvents = events.filter((e) => e.eventType === 'problem_attempt');
  let cumulativeAttempts = 0;
  let cumulativePassed = 0;
  const improvementOverTime = attemptEvents.map((ev, idx) => {
    cumulativeAttempts += 1;
    if (ev.passed) cumulativePassed += 1;
    return {
      index: idx + 1,
      date: ev.createdAt,
      lessonSlug: ev.lessonSlug,
      passed: Boolean(ev.passed),
      cumulativeAccuracyPercent: Math.round((cumulativePassed / cumulativeAttempts) * 100),
    };
  });

  // Adaptive recommendations based on real performance evidence
  const recommendations: AdaptiveRecommendation[] = [];

  for (const item of topicAccuracy) {
    if (item.failed >= REPEATED_MISTAKE_THRESHOLD && item.accuracyPercent < 65) {
      recommendations.push({
        id: `rev-${item.lessonSlug}`,
        type: 'revision',
        title: `Revise ${item.lessonTitle}`,
        reason: `You had ${item.failed} failed attempts (${item.accuracyPercent}% accuracy) in ${item.lessonTitle}.`,
        actionLabel: 'Review Lesson',
        actionPath: `/learn/${item.topicSlug}/${item.lessonSlug}`,
      });
    }
  }

  for (const m of repeatedMistakes) {
    const alreadyAdded = recommendations.some((r) => r.id === `rev-${m.lessonSlug}`);
    if (!alreadyAdded) {
      const found = findLessonAcrossCurriculum(m.lessonSlug);
      const tSlug = found?.topic.slug ?? 'arrays';
      recommendations.push({
        id: `mistake-${m.lessonSlug}`,
        type: 'revision',
        title: `Address "${m.tag}" in ${found?.lesson.title ?? m.lessonSlug}`,
        reason: `This mistake occurred ${m.count} times across practice attempts.`,
        actionLabel: 'Practice Lesson',
        actionPath: `/learn/${tSlug}/${m.lessonSlug}`,
      });
    }
  }

  const avgMinutesPerSolved =
    progress.totalProblemsSolved > 0
      ? problemRows.reduce((acc, p) => acc + (p.totalTimeMinutes || 0), 0) /
        progress.totalProblemsSolved
      : null;

  if (
    progress.totalProblemsSolved >= 2 &&
    overallAccuracyPercent !== null &&
    overallAccuracyPercent >= 80 &&
    avgMinutesPerSolved !== null &&
    avgMinutesPerSolved <= 8
  ) {
    recommendations.push({
      id: 'challenge-patterns',
      type: 'challenge',
      title: 'Advance to Challenging Array Patterns',
      reason: `Strong ${overallAccuracyPercent}% accuracy with fast solve times (~${Math.round(avgMinutesPerSolved)}m avg).`,
      actionLabel: 'Try Two-Pointer / Kadane Patterns',
      actionPath: '/learn/arrays/two-pointer-technique',
    });
  }

  if (
    progress.totalLessonsCompleted >= 2 &&
    failedAttempts >= 2 &&
    overallAccuracyPercent !== null &&
    overallAccuracyPercent < 65 &&
    preferences.preferredExplanationStyle !== 'code-first'
  ) {
    recommendations.push({
      id: 'switch-code-first',
      type: 'methodology',
      title: 'Switch to Code-First Exercises',
      reason:
        'You are completing theory lessons steadily, but implementation attempts show friction. Code-first walkthroughs can bridge theory to code.',
      actionLabel: 'Switch to Code-First',
      actionPath: '/tutor',
      suggestedStrategy: 'code-first',
    });
  }

  const strengths: string[] = [...profile.masteredConcepts];
  for (const t of topicAccuracy) {
    if (t.attempts >= 2 && t.accuracyPercent >= 80 && !strengths.includes(t.lessonTitle)) {
      strengths.push(`${t.lessonTitle} (${t.accuracyPercent}% accuracy)`);
    }
  }

  const improvementAreas: string[] = [...profile.revisionConcepts];
  for (const m of repeatedMistakes) {
    const label = `${m.tag} (${m.count}x)`;
    if (!improvementAreas.includes(label)) improvementAreas.push(label);
  }

  return {
    summary: {
      lessonsCompleted: progress.totalLessonsCompleted,
      totalMinutesSpent: profile.totalMinutesSpent,
      problemsAttempted: totalAttempts,
      problemsSolved: progress.totalProblemsSolved,
      failedAttempts,
      overallAccuracyPercent,
      streakDays: profile.streakDays,
    },
    preferences: {
      knowledgeLevel: preferences.knowledgeLevel,
      preferredLanguage: preferences.preferredLanguage,
      preferredExplanationStyle: preferences.preferredExplanationStyle,
    },
    strengths,
    improvementAreas,
    repeatedMistakes,
    topicAccuracy,
    improvementOverTime,
    recommendations,
  };
}
