import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  generatePersonalizedLessonNotes,
  getAllTopicsOverviewForUser,
  getLessonDetailForUser,
  getTopicOverviewForUser,
  markLessonCompleted,
  toggleProblemCompletion,
} from '../services/lessonService.js';

export const curriculumRouter = Router();

const notesRequestSchema = z.object({
  regenerate: z.boolean().optional().default(false),
});

const problemStatusSchema = z.object({
  completed: z.boolean(),
});

curriculumRouter.use(requireMongoConnected, requireAuth);

curriculumRouter.get('/', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const topics = await getAllTopicsOverviewForUser(authUser.id);
    res.json({ ok: true, topics });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.get('/:topicSlug', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const topic = await getTopicOverviewForUser(authUser.id, req.params.topicSlug);
    res.json({ ok: true, topic });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.get('/:topicSlug/lessons/:lessonSlug', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const detail = await getLessonDetailForUser(
      authUser.id,
      req.params.topicSlug,
      req.params.lessonSlug,
    );
    res.json({ ok: true, ...detail });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.post('/:topicSlug/lessons/:lessonSlug/notes', async (req, res, next) => {
  try {
    const parsed = notesRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      throw new AppError('Invalid request body.', 400, 'VALIDATION_ERROR');
    }

    const authUser = req.authUser!;
    const result = await generatePersonalizedLessonNotes({
      userId: authUser.id,
      username: authUser.username,
      topicSlug: req.params.topicSlug,
      lessonSlug: req.params.lessonSlug,
      regenerate: parsed.data.regenerate,
    });

    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.post('/:topicSlug/lessons/:lessonSlug/complete', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const result = await markLessonCompleted({
      userId: authUser.id,
      username: authUser.username,
      topicSlug: req.params.topicSlug,
      lessonSlug: req.params.lessonSlug,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

curriculumRouter.patch(
  '/:topicSlug/lessons/:lessonSlug/problems/:problemSlug',
  async (req, res, next) => {
    try {
      const parsed = problemStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError('Expected { "completed": boolean }.', 400, 'VALIDATION_ERROR');
      }

      const authUser = req.authUser!;
      const result = await toggleProblemCompletion({
        userId: authUser.id,
        topicSlug: req.params.topicSlug,
        lessonSlug: req.params.lessonSlug,
        problemSlug: req.params.problemSlug,
        completed: parsed.data.completed,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
