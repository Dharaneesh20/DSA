import fs from 'node:fs/promises';
import path from 'node:path';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectMongo, disconnectMongo } from './services/mongoManager.js';
import { logger } from './utils/logger.js';

async function ensureStorageDirectory(): Promise<void> {
  const usersDir = path.join(env.RESOLVED_STORAGE_ROOT, 'users');
  await fs.mkdir(usersDir, { recursive: true });
}

async function main(): Promise<void> {
  await ensureStorageDirectory();
  await connectMongo();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`DSA Mentor backend listening on http://127.0.0.1:${env.PORT}`, {
      environment: env.NODE_ENV,
      storageRoot: env.RESOLVED_STORAGE_ROOT,
    });
  });

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectMongo();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.error('Fatal startup error', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
