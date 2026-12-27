import { Router } from 'express';
import { z } from 'zod';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import {
  CURRICULUM_CATEGORIES,
  FULL_TOPIC_CATALOG,
} from '../data/curriculum/categories.js';
import { getTopicBySlug } from '../data/curriculum/index.js';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  generatePersonalizedLessonNotes,
  getAllPracticeProblemsForUser,
  getCurriculumCatalogForUser,
  getLessonDetailForUser,
  getTopicOverviewForUser,
  markLessonCompleted,
  submitLessonAssessment,
  toggleProblemCompletion,
  updateSectionProgress,
  type AiLessonMode,
} from '../services/lessonService.js';

export const curriculumRouter = Router();

const notesRequestSchema = z.object({
  regenerate: z.boolean().optional().default(false),
  mode: z
    .enum([
      'default',
      'explain-differently',
      'another-example',
      'dry-run',
      'explain-complexity',
      'simplify',
      'advanced',
      'practice-questions',
    ])
    .optional()
    .default('default'),
  knowledgeLevel: z.enum(KNOWLEDGE_LEVELS).optional(),
  preferredLanguage: z.enum(PROGRAMMING_LANGUAGES).optional(),
});

const sectionSchema = z.object({
  sectionId: z.string().trim().min(1),
  completed: z.boolean().default(true),
});

const assessmentSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
});

const problemPatchSchema = z
  .object({
    completed: z.boolean().optional(),
    notes: z.string().max(4000).optional(),
  })
  .refine((v) => v.completed !== undefined || v.notes !== undefined, {
    message: 'Provide completed or notes.',
  });

curriculumRouter.get('/public', (_req, res) => {
  const topics = FULL_TOPIC_CATALOG.map((meta) => {
    const impl = getTopicBySlug(meta.slug);
    return {
      ...meta,
      totalLessons: impl ? impl.lessons.length : 0,
    };
  });
  res.json({
    ok: true,
    categories: CURRICULUM_CATEGORIES,
    topics,
  });
});

curriculumRouter.use(requireMongoConnected, requireAuth);

curriculumRouter.get('/', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const catalog = await getCurriculumCatalogForUser(authUser.id);
    res.json({ ok: true, ...catalog });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.get('/practice/all', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const problems = await getAllPracticeProblemsForUser(authUser.id);
    res.json({ ok: true, problems });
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
    const levelParse = z.enum(KNOWLEDGE_LEVELS).optional().safeParse(req.query.level);
    const langParse = z.enum(PROGRAMMING_LANGUAGES).optional().safeParse(req.query.language);
    const detail = await getLessonDetailForUser(
      authUser.id,
      req.params.topicSlug,
      req.params.lessonSlug,
      levelParse.success ? levelParse.data : undefined,
      langParse.success ? langParse.data : undefined,
    );
    res.json({ ok: true, ...detail });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.patch('/:topicSlug/lessons/:lessonSlug/sections', async (req, res, next) => {
  try {
    const parsed = sectionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('Invalid section payload.', 400, 'VALIDATION_ERROR');
    }
    const authUser = req.authUser!;
    const result = await updateSectionProgress({
      userId: authUser.id,
      topicSlug: req.params.topicSlug,
      lessonSlug: req.params.lessonSlug,
      ...parsed.data,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

curriculumRouter.post('/:topicSlug/lessons/:lessonSlug/assessment', async (req, res, next) => {
  try {
    const parsed = assessmentSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('Invalid assessment answers.', 400, 'VALIDATION_ERROR');
    }
    const authUser = req.authUser!;
    const result = await submitLessonAssessment({
      userId: authUser.id,
      topicSlug: req.params.topicSlug,
      lessonSlug: req.params.lessonSlug,
      answers: parsed.data.answers,
    });
    res.json(result);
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
      mode: parsed.data.mode as AiLessonMode,
      knowledgeLevel: parsed.data.knowledgeLevel,
      preferredLanguage: parsed.data.preferredLanguage,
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
      const parsed = problemPatchSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError('Invalid problem update payload.', 400, 'VALIDATION_ERROR');
      }

      const authUser = req.authUser!;
      const result = await toggleProblemCompletion({
        userId: authUser.id,
        topicSlug: req.params.topicSlug,
        lessonSlug: req.params.lessonSlug,
        problemSlug: req.params.problemSlug,
        completed: parsed.data.completed,
        notes: parsed.data.notes,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
