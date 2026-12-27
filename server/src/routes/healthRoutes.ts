import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { inspectDockerMongo, provisionMongoContainer } from '../services/dockerService.js';
import { checkLeetCodeApiHealth } from '../services/leetcodeService.js';
import { checkLmStudioHealth } from '../services/lmStudioService.js';
import { checkMongoHealth } from '../services/mongoManager.js';
import { checkSearxngHealth } from '../services/searxngService.js';

export const healthRouter = Router();

const provisionSchema = z.object({
  approved: z.boolean(),
});

function getBackendHealth() {
  return {
    service: 'backend' as const,
    status: 'connected' as const,
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    environment: process.env.NODE_ENV ?? 'development',
    checkedAt: new Date().toISOString(),
  };
}

healthRouter.get('/', async (_req, res, next) => {
  try {
    const [mongodb, lmStudio, searxng, leetcode, docker] = await Promise.all([
      checkMongoHealth(),
      checkLmStudioHealth(),
      checkSearxngHealth(),
      checkLeetCodeApiHealth(),
      inspectDockerMongo(),
    ]);

    const backend = getBackendHealth();
    const allReady =
      mongodb.status === 'connected' &&
      lmStudio.status === 'connected' &&
      searxng.status === 'connected' &&
      leetcode.status === 'connected';

    res.json({
      ok: true,
      overallStatus: allReady ? 'ready' : 'degraded',
      services: {
        backend,
        mongodb,
        lmStudio,
        searxng,
        leetcode,
      },
      docker,
    });
  } catch (err) {
    next(err);
  }
});

healthRouter.get('/backend', (_req, res) => {
  res.json({
    ok: true,
    ...getBackendHealth(),
  });
});

healthRouter.get('/mongodb', async (_req, res, next) => {
  try {
    const result = await checkMongoHealth();
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

healthRouter.get('/lm-studio', async (_req, res, next) => {
  try {
    const result = await checkLmStudioHealth();
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

healthRouter.get('/searxng', async (_req, res, next) => {
  try {
    const result = await checkSearxngHealth();
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

healthRouter.get('/leetcode', async (_req, res, next) => {
  try {
    const result = await checkLeetCodeApiHealth();
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

healthRouter.get('/docker', async (_req, res, next) => {
  try {
    const result = await inspectDockerMongo();
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
});

healthRouter.post('/docker/provision', async (req, res, next) => {
  try {
    const parsed = provisionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Invalid request body. Expected { "approved": boolean }.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const result = await provisionMongoContainer(parsed.data.approved);
    if (result.ok) {
      await checkMongoHealth();
    }

    res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    next(err);
  }
});
