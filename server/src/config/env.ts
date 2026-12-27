import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

// Load .env from server/ first if present, then fall back to repo root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.join(repoRoot, '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/dsa_mentor'),
  MONGODB_CONNECT_TIMEOUT_MS: z.coerce.number().int().min(500).max(60000).default(5000),

  MONGO_DOCKER_IMAGE: z.string().min(1).default('mongo:7'),
  MONGO_CONTAINER_NAME: z.string().min(1).default('dsa-mentor-mongodb'),
  MONGO_VOLUME_NAME: z.string().min(1).default('dsa_mentor_mongo_data'),

  LM_STUDIO_BASE_URL: z.string().url().default('http://127.0.0.1:1234/v1'),
  LM_STUDIO_MODEL: z.string().default(''),
  LM_STUDIO_CONTEXT_WINDOW: z.coerce.number().int().min(512).max(1048576).default(8192),
  LM_STUDIO_MAX_TOKENS: z.coerce.number().int().min(64).max(131072).default(2048),
  LM_STUDIO_TIMEOUT_MS: z.coerce.number().int().min(500).max(60000).default(5000),
  LM_STUDIO_CHAT_TIMEOUT_MS: z.coerce.number().int().min(5000).max(600000).default(120000),

  SEARXNG_BASE_URL: z.string().url().default('http://127.0.0.1:8080'),
  SEARXNG_TIMEOUT_MS: z.coerce.number().int().min(500).max(60000).default(5000),

  LEETCODE_API_BASE_URL: z.string().url().default('http://127.0.0.1:3001'),
  LEETCODE_API_TIMEOUT_MS: z.coerce.number().int().min(500).max(60000).default(6000),

  STORAGE_ROOT: z.string().default('./storage'),

  JWT_SECRET: z.string().min(16).default('dsa-mentor-dev-jwt-secret-change-me'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  REPO_ROOT: repoRoot,
  RESOLVED_STORAGE_ROOT: path.isAbsolute(parsed.data.STORAGE_ROOT)
    ? parsed.data.STORAGE_ROOT
    : path.resolve(repoRoot, parsed.data.STORAGE_ROOT),
  DOCKER_COMPOSE_PATH: path.join(repoRoot, 'docker', 'docker-compose.yml'),
} as const;
