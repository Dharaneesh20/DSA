import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export type ServiceStatus = 'connected' | 'disconnected' | 'error';

export interface MongoHealthResult {
  service: 'mongodb';
  status: ServiceStatus;
  readyState: number;
  readyStateLabel: string;
  database: string | null;
  latencyMs: number | null;
  message: string;
  checkedAt: string;
}

const READY_STATE_LABELS: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;

function attachListeners(): void {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connected', { database: mongoose.connection.name });
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error', { error: err.message });
  });
}

export async function connectMongo(): Promise<boolean> {
  attachListeners();

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: env.MONGODB_CONNECT_TIMEOUT_MS,
      connectTimeoutMS: env.MONGODB_CONNECT_TIMEOUT_MS,
    });
    return true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown MongoDB connection error';
    logger.warn('MongoDB initial connection failed; server will continue running', {
      error: message,
    });
    return false;
  }
}

export async function disconnectMongo(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export async function checkMongoHealth(): Promise<MongoHealthResult> {
  const checkedAt = new Date().toISOString();
  const start = performance.now();

  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: env.MONGODB_CONNECT_TIMEOUT_MS,
        connectTimeoutMS: env.MONGODB_CONNECT_TIMEOUT_MS,
      });
    }

    const db = mongoose.connection.db;
    if (!db) {
      return {
        service: 'mongodb',
        status: 'disconnected',
        readyState: mongoose.connection.readyState,
        readyStateLabel: READY_STATE_LABELS[mongoose.connection.readyState] ?? 'unknown',
        database: null,
        latencyMs: Math.round(performance.now() - start),
        message: 'MongoDB client has no active database handle.',
        checkedAt,
      };
    }

    await db.admin().ping();
    const latencyMs = Math.round(performance.now() - start);

    return {
      service: 'mongodb',
      status: 'connected',
      readyState: mongoose.connection.readyState,
      readyStateLabel: READY_STATE_LABELS[mongoose.connection.readyState] ?? 'connected',
      database: mongoose.connection.name || null,
      latencyMs,
      message: 'MongoDB ping succeeded.',
      checkedAt,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    const message = err instanceof Error ? err.message : 'MongoDB connection check failed';

    return {
      service: 'mongodb',
      status: 'disconnected',
      readyState: mongoose.connection.readyState,
      readyStateLabel: READY_STATE_LABELS[mongoose.connection.readyState] ?? 'disconnected',
      database: null,
      latencyMs,
      message,
      checkedAt,
    };
  }
}
