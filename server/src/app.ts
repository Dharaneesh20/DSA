import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { analyticsRouter } from './routes/analyticsRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { curriculumRouter } from './routes/curriculumRoutes.js';
import { dashboardRouter } from './routes/dashboardRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';
import { playgroundRouter } from './routes/playgroundRoutes.js';
import { tutorRouter } from './routes/tutorRoutes.js';
import { logger } from './utils/logger.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use((req, res, next) => {
    const start = performance.now();
    res.on('finish', () => {
      logger.debug('HTTP request', {
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Math.round(performance.now() - start),
      });
    });
    next();
  });

  app.use('/api/health', healthRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/curriculum', curriculumRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/playground', playgroundRouter);
  app.use('/api/tutor', tutorRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
