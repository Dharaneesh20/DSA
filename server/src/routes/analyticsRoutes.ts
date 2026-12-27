import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getStudentLearningAnalytics,
  recordProblemAttempt,
  recordStudyTime,
} from '../services/analyticsService.js';

export const analyticsRouter = Router();

const attemptSchema = z.object({
  topicSlug: z.string().trim().min(1),
  lessonSlug: z.string().trim().min(1),
  problemSlug: z.string().trim().min(1),
  passed: z.boolean(),
  durationMinutes: z.number().min(1).max(240).default(5),
  mistakeTag: z.string().trim().max(120).optional(),
});

const studyTimeSchema = z.object({
  topicSlug: z.string().trim().min(1),
  lessonSlug: z.string().trim().min(1),
  durationMinutes: z.number().min(1).max(240),
});

analyticsRouter.use(requireMongoConnected, requireAuth);

analyticsRouter.get('/profile', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const analytics = await getStudentLearningAnalytics(authUser.id);
    res.json({ ok: true, ...analytics });
  } catch (err) {
    next(err);
  }
});

analyticsRouter.post('/attempt', async (req, res, next) => {
  try {
    const parsed = attemptSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid attempt payload.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const authUser = req.authUser!;
    const result = await recordProblemAttempt({
      userId: authUser.id,
      username: authUser.username,
      ...parsed.data,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

analyticsRouter.post('/study-time', async (req, res, next) => {
  try {
    const parsed = studyTimeSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid study-time payload.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const authUser = req.authUser!;
    const result = await recordStudyTime({
      userId: authUser.id,
      ...parsed.data,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});
