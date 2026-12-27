import bcrypt from 'bcrypt';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import { LearningProfile } from '../models/LearningProfile.js';
import { LearningProgress } from '../models/LearningProgress.js';
import { User } from '../models/User.js';
import { UserPreferences } from '../models/UserPreferences.js';
import { initPersonaFile } from '../services/personaService.js';

export const authRouter = Router();

const BCRYPT_SALT_ROUNDS = 12;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
});

const registerSchema = z.object({
  username: z.string().trim().min(2, 'Username must be at least 2 characters').max(40),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
  knowledgeLevel: z.enum(KNOWLEDGE_LEVELS),
  preferredLanguage: z.enum(PROGRAMMING_LANGUAGES),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

function signSessionToken(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

authRouter.use(requireMongoConnected);

authRouter.post('/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Validation failed.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const { username, email, password, knowledgeLevel, preferredLanguage } = parsed.data;

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await User.create({
      username,
      email,
      passwordHash,
      role: 'student',
    });

    const userId = user._id.toString();

    const personaFilePath = await initPersonaFile({
      userId,
      username: user.username,
      knowledgeLevel,
      preferredLanguage,
      preferredExplanationStyle: 'adaptive',
      explanationDepth: 'balanced',
    });

    const [preferences] = await Promise.all([
      UserPreferences.create({
        userId: user._id,
        knowledgeLevel,
        preferredLanguage,
        preferredExplanationStyle: 'adaptive',
        explanationDepth: 'balanced',
      }),
      LearningProfile.create({
        userId: user._id,
        personaFilePath,
        streakDays: 0,
        lastActiveDate: null,
      }),
      LearningProgress.create({
        userId: user._id,
        currentTopicSlug: null,
        currentTopicTitle: null,
        completedTopicsCount: 0,
        totalLessonsCompleted: 0,
        totalProblemsSolved: 0,
        overallCompletionPercent: 0,
        topicProgress: [],
      }),
    ]);

    const token = signSessionToken(userId, user.email);

    res.status(201).json({
      ok: true,
      token,
      user: {
        id: userId,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      preferences: {
        knowledgeLevel: preferences.knowledgeLevel,
        preferredLanguage: preferences.preferredLanguage,
        preferredExplanationStyle: preferences.preferredExplanationStyle,
        explanationDepth: preferences.explanationDepth,
        leetcodeUsername: preferences.leetcodeUsername ?? null,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        'Validation failed.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const { email, password } = parsed.data;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const preferences = await UserPreferences.findOne({ userId: user._id }).lean();
    const token = signSessionToken(user._id.toString(), user.email);

    res.json({
      ok: true,
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      preferences: preferences
        ? {
            knowledgeLevel: preferences.knowledgeLevel,
            preferredLanguage: preferences.preferredLanguage,
            preferredExplanationStyle: preferences.preferredExplanationStyle,
            explanationDepth: preferences.explanationDepth,
            leetcodeUsername: preferences.leetcodeUsername ?? null,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.json({
    ok: true,
    message: 'Logged out successfully.',
  });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const authUser = req.authUser!;
    const [user, preferences] = await Promise.all([
      User.findById(authUser.id).lean(),
      UserPreferences.findOne({ userId: authUser.id }).lean(),
    ]);

    if (!user) {
      throw new AppError('User not found.', 404, 'NOT_FOUND');
    }

    res.json({
      ok: true,
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      preferences: preferences
        ? {
            knowledgeLevel: preferences.knowledgeLevel,
            preferredLanguage: preferences.preferredLanguage,
            preferredExplanationStyle: preferences.preferredExplanationStyle,
            explanationDepth: preferences.explanationDepth,
            leetcodeUsername: preferences.leetcodeUsername ?? null,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
});
