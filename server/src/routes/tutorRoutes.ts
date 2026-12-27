import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { TutorSession } from '../models/TutorSession.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  recordExplicitFeedback,
  type ConcreteStrategy,
} from '../services/adaptiveService.js';
import { checkLmStudioHealth } from '../services/lmStudioService.js';
import { readPersonaMarkdown } from '../services/personaService.js';
import { streamTutorTurn } from '../services/tutorService.js';

export const tutorRouter = Router();

const chatSchema = z.object({
  sessionId: z.string().regex(/^[a-fA-F0-9]{24}$/).optional(),
  topicTitle: z.string().trim().min(2).max(120).default('Arrays & Memory Fundamentals'),
  message: z.string().trim().min(1, 'Message cannot be empty').max(4000),
  model: z.string().trim().max(200).optional(),
  includeResearch: z.boolean().optional().default(false),
  regenerate: z.boolean().optional().default(false),
});

const feedbackSchema = z.object({
  strategy: z.enum([
    'concept-first',
    'code-first',
    'visual-first',
    'problem-first',
    'example-first',
  ]),
  helpful: z.boolean(),
});

tutorRouter.use(requireMongoConnected, requireAuth);

tutorRouter.get('/models', async (_req, res, next) => {
  try {
    const health = await checkLmStudioHealth();
    res.json({
      ok: true,
      status: health.status,
      loadedModels: health.loadedModels,
      activeModel: health.activeModel,
      contextWindow: env.LM_STUDIO_CONTEXT_WINDOW,
      maxTokens: env.LM_STUDIO_MAX_TOKENS,
      message: health.message,
    });
  } catch (err) {
    next(err);
  }
});

tutorRouter.get('/persona', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const markdown = await readPersonaMarkdown(authUser.id);
    res.json({
      ok: true,
      markdown,
    });
  } catch (err) {
    next(err);
  }
});

tutorRouter.get('/sessions', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const sessions = await TutorSession.find({ userId: authUser.id })
      .sort({ updatedAt: -1 })
      .limit(20)
      .select('topicSlug topicTitle activeStrategy totalTokensUsed updatedAt createdAt')
      .lean();

    res.json({
      ok: true,
      sessions: sessions.map((s) => ({
        id: s._id.toString(),
        topicSlug: s.topicSlug,
        topicTitle: s.topicTitle,
        activeStrategy: s.activeStrategy,
        totalTokensUsed: s.totalTokensUsed,
        updatedAt: s.updatedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
});

tutorRouter.get('/sessions/:sessionId', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const { sessionId } = req.params;
    if (!/^[a-fA-F0-9]{24}$/.test(sessionId)) {
      throw new AppError('Invalid session ID.', 400, 'INVALID_SESSION_ID');
    }

    const session = await TutorSession.findOne({
      _id: sessionId,
      userId: authUser.id,
    }).lean();

    if (!session) {
      throw new AppError('Tutor session not found.', 404, 'SESSION_NOT_FOUND');
    }

    res.json({
      ok: true,
      session: {
        id: session._id.toString(),
        topicSlug: session.topicSlug,
        topicTitle: session.topicTitle,
        activeStrategy: session.activeStrategy,
        summary: session.summary,
        totalTokensUsed: session.totalTokensUsed,
        messages: session.messages,
        updatedAt: session.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

tutorRouter.delete('/sessions/:sessionId', async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const { sessionId } = req.params;
    if (!/^[a-fA-F0-9]{24}$/.test(sessionId)) {
      throw new AppError('Invalid session ID.', 400, 'INVALID_SESSION_ID');
    }

    const deleted = await TutorSession.findOneAndDelete({
      _id: sessionId,
      userId: authUser.id,
    });
    if (!deleted) {
      throw new AppError('Tutor session not found.', 404, 'SESSION_NOT_FOUND');
    }

    res.json({ ok: true, deletedSessionId: sessionId });
  } catch (err) {
    next(err);
  }
});

tutorRouter.post('/feedback', async (req, res, next) => {
  try {
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid feedback payload.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const authUser = req.authUser!;
    const [preferences, profile] = await Promise.all([
      UserPreferences.findOne({ userId: authUser.id }),
      LearningProfile.findOne({ userId: authUser.id }),
    ]);

    if (!preferences || !profile) {
      throw new AppError('Student profile not found.', 404, 'PROFILE_NOT_FOUND');
    }

    await recordExplicitFeedback({
      userId: authUser.id,
      username: authUser.username,
      preferences,
      profile,
      strategy: parsed.data.strategy as ConcreteStrategy,
      helpful: parsed.data.helpful,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

tutorRouter.post('/chat', async (req, res, next) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    next(
      new AppError(
        'Validation failed.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      ),
    );
    return;
  }

  const authUser = req.authUser!;
  const abortController = new AbortController();
  req.on('close', () => {
    abortController.abort();
  });

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event: string, data: unknown) => {
    if (res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const result = await streamTutorTurn({
      userId: authUser.id,
      username: authUser.username,
      sessionId: parsed.data.sessionId,
      topicTitle: parsed.data.topicTitle,
      message: parsed.data.message,
      model: parsed.data.model || undefined,
      includeResearch: parsed.data.includeResearch,
      regenerate: parsed.data.regenerate,
      signal: abortController.signal,
      onEvent: (ev) => sendEvent(ev.type, ev),
    });

    sendEvent('complete', {
      type: 'complete',
      sessionId: result.sessionId,
      messageId: result.messageId,
      totalTokensUsed: result.totalTokensUsed,
      status: result.status,
    });
    res.end();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unexpected tutor streaming error.';
    const code = err instanceof AppError ? err.code : 'TUTOR_ERROR';
    sendEvent('error', { code, message });
    res.end();
  }
});
