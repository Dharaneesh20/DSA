import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from './errorHandler.js';

export interface AuthUserContext {
  id: string;
  username: string;
  email: string;
  role: 'student';
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUserContext;
    }
  }
}

interface JwtPayload {
  sub?: string;
  email?: string;
}

export function requireMongoConnected(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (mongoose.connection.readyState !== 1) {
    next(
      new AppError(
        'Database is currently disconnected. Start MongoDB from the Infrastructure Dashboard first.',
        503,
        'DATABASE_UNAVAILABLE',
      ),
    );
    return;
  }
  next();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError('Authentication token missing.', 401, 'UNAUTHORIZED');
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new AppError('Invalid or expired session token.', 401, 'INVALID_TOKEN');
    }

    if (!decoded.sub) {
      throw new AppError('Invalid token payload.', 401, 'INVALID_TOKEN');
    }

    const user = await User.findById(decoded.sub).lean();
    if (!user) {
      throw new AppError('Account no longer exists.', 401, 'UNAUTHORIZED');
    }

    req.authUser = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}
