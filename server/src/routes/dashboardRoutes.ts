import { Router } from 'express';
import { z } from 'zod';
import {
  EXPLANATION_DEPTHS,
  EXPLANATION_STYLES,
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type KnowledgeLevel,
} from '../constants/learning.js';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { LessonHistory } from '../models/LessonHistory.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { getLeetCodeUserStats } from '../services/leetcodeService.js';
import { updatePersonaPreferences } from '../services/personaService.js';

export const dashboardRouter = Router();

const updatePreferencesSchema = z
  .object({
    knowledgeLevel: z.enum(KNOWLEDGE_LEVELS).optional(),
    preferredLanguage: z.enum(PROGRAMMING_LANGUAGES).optional(),
    preferredExplanationStyle: z.enum(EXPLANATION_STYLES).optional(),
    explanationDepth: z.enum(EXPLANATION_DEPTHS).optional(),
    leetcodeUsername: z
      .string()
      .trim()
      .max(40)
      .regex(/^[a-zA-Z0-9_-]*$/, 'Invalid LeetCode username characters.')
      .nullable()
      .optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one preference field must be provided.',
  });

const STARTING_RECOMMENDATIONS: Record<
  KnowledgeLevel,
  { topicSlug: string; topicTitle: string; lessonTitle: string; summary: string }
> = {
  Beginner: {
    topicSlug: 'arrays-and-memory',
    topicTitle: 'Arrays & Memory Fundamentals',
    lessonTitle: 'Contiguous Memory, Indexing & Big-O Basics',
    summary:
      'Build intuition for how arrays are laid out in memory, why indexing is O(1), and how traversal scales.',
  },
  Intermediate: {
    topicSlug: 'two-pointers-sliding-window',
    topicTitle: 'Two Pointers & Sliding Window',
    lessonTitle: 'Linear-Time Subarray & Pair Search Patterns',
    summary:
      'Eliminate nested O(n²) loops by maintaining invariant windows and converging pointers.',
  },
  Experienced: {
    topicSlug: 'dynamic-programming',
    topicTitle: 'Dynamic Programming Patterns',
    lessonTitle: 'State Definition, Transitions & Memoization vs Tabulation',
    summary:
      'Formulate optimal substructure, identify overlapping subproblems, and optimize space complexity.',
  },
};

dashboardRouter.use(requireMongoConnected, requireAuth);

dashboardRouter.get('/', async (req, res, next) => {
  try {
    const authUser = req.authUser!;

    const [preferences, profile, progress, recentLessons] = await Promise.all([
      UserPreferences.findOne({ userId: authUser.id }).lean(),
      LearningProfile.findOne({ userId: authUser.id }).lean(),
      LearningProgress.findOne({ userId: authUser.id }).lean(),
      LessonHistory.find({ userId: authUser.id })
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    if (!preferences) {
      throw new AppError('Student preferences not found.', 404, 'PREFERENCES_NOT_FOUND');
    }

    const totalLessonsCompleted = progress?.totalLessonsCompleted ?? 0;
    const isOnboarding = recentLessons.length === 0 && totalLessonsCompleted === 0;
    const recommended = STARTING_RECOMMENDATIONS[preferences.knowledgeLevel];

    res.json({
      ok: true,
      student: {
        id: authUser.id,
        username: authUser.username,
        email: authUser.email,
      },
      preferences: {
        knowledgeLevel: preferences.knowledgeLevel,
        preferredLanguage: preferences.preferredLanguage,
        preferredExplanationStyle: preferences.preferredExplanationStyle,
        explanationDepth: preferences.explanationDepth,
        leetcodeUsername: preferences.leetcodeUsername ?? null,
      },
      onboarding: {
        isNewStudent: isOnboarding,
        message: isOnboarding
          ? 'Welcome to DSA Mentor. Your learning history is empty — no progress has been fabricated. Start your first topic once the AI curriculum engine is enabled in the next phase.'
          : null,
      },
      currentTopic: progress?.currentTopicTitle
        ? {
            slug: progress.currentTopicSlug,
            title: progress.currentTopicTitle,
          }
        : null,
      progress: {
        completedTopicsCount: progress?.completedTopicsCount ?? 0,
        totalLessonsCompleted,
        totalProblemsSolved: progress?.totalProblemsSolved ?? 0,
        overallCompletionPercent: progress?.overallCompletionPercent ?? 0,
        topicProgress: progress?.topicProgress ?? [],
      },
      streak: {
        days: profile?.streakDays ?? 0,
        lastActiveDate: profile?.lastActiveDate ?? null,
      },
      recentLessons: recentLessons.map((item) => ({
        id: item._id.toString(),
        topicSlug: item.topicSlug,
        topicTitle: item.topicTitle,
        lessonTitle: item.lessonTitle,
        status: item.status,
        languageUsed: item.languageUsed,
        startedAt: item.startedAt,
        completedAt: item.completedAt,
      })),
      recommendedNextLesson: {
        ...recommended,
        preferredLanguage: preferences.preferredLanguage,
        curriculumReady: false,
        note: 'Recommended starting point based on your selected knowledge level. Interactive AI tutoring will unlock in Phase 2.',
      },
      practiceSection: {
        available: false,
        solvedCount: progress?.totalProblemsSolved ?? 0,
        message:
          'Practice problem workspace will be activated when the DSA curriculum & problem engine is added. No synthetic problem stats are shown.',
      },
    });
  } catch (err) {
    next(err);
  }
});

dashboardRouter.patch('/preferences', async (req, res, next) => {
  try {
    const parsed = updatePreferencesSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Validation failed.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const authUser = req.authUser!;
    const setPayload = {
      ...parsed.data,
      ...(parsed.data.leetcodeUsername !== undefined
        ? { leetcodeUsername: parsed.data.leetcodeUsername || null }
        : {}),
    };
    const updated = await UserPreferences.findOneAndUpdate(
      { userId: authUser.id },
      { $set: setPayload },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      throw new AppError('Student preferences not found.', 404, 'PREFERENCES_NOT_FOUND');
    }

    await updatePersonaPreferences(authUser.id, {
      username: authUser.username,
      knowledgeLevel: updated.knowledgeLevel,
      preferredLanguage: updated.preferredLanguage,
      preferredExplanationStyle: updated.preferredExplanationStyle,
      explanationDepth: updated.explanationDepth,
    });

    res.json({
      ok: true,
      preferences: {
        knowledgeLevel: updated.knowledgeLevel,
        preferredLanguage: updated.preferredLanguage,
        preferredExplanationStyle: updated.preferredExplanationStyle,
        explanationDepth: updated.explanationDepth,
        leetcodeUsername: updated.leetcodeUsername ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
});

dashboardRouter.get('/leetcode', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const preferences = await UserPreferences.findOne({ userId: authUser.id }).lean();
    if (!preferences) {
      throw new AppError('Student preferences not found.', 404, 'PREFERENCES_NOT_FOUND');
    }

    const username = preferences.leetcodeUsername?.trim();
    if (!username) {
      res.json({
        ok: true,
        configured: false,
        username: null,
        stats: null,
      });
      return;
    }

    const stats = await getLeetCodeUserStats(username);
    res.json({
      ok: true,
      configured: true,
      username,
      stats,
    });
  } catch (err) {
    next(err);
  }
});
