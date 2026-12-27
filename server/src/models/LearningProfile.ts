import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IStrategyEvidence {
  conceptFirst: number;
  codeFirst: number;
  visualFirst: number;
  problemFirst: number;
  exampleFirst: number;
}

export interface IMistakeStat {
  tag: string;
  lessonSlug: string;
  count: number;
  lastOccurredAt: Date;
}

export interface ILearningProfile extends Document {
  userId: Types.ObjectId;
  personaFilePath: string;
  masteredConcepts: string[];
  revisionConcepts: string[];
  commonMistakes: string[];
  mistakeStats: IMistakeStat[];
  unresolvedQuestions: string[];
  strategyEvidence: IStrategyEvidence;
  totalMinutesSpent: number;
  learningSpeed: 'steady' | 'fast' | 'deliberate';
  streakDays: number;
  lastActiveDate: Date | null;
  lastConsolidatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const strategyEvidenceSchema = new Schema<IStrategyEvidence>(
  {
    conceptFirst: { type: Number, default: 0, min: 0 },
    codeFirst: { type: Number, default: 0, min: 0 },
    visualFirst: { type: Number, default: 0, min: 0 },
    problemFirst: { type: Number, default: 0, min: 0 },
    exampleFirst: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const mistakeStatSchema = new Schema<IMistakeStat>(
  {
    tag: { type: String, required: true, trim: true },
    lessonSlug: { type: String, required: true, trim: true },
    count: { type: Number, default: 1, min: 1 },
    lastOccurredAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const learningProfileSchema = new Schema<ILearningProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    personaFilePath: {
      type: String,
      required: true,
    },
    masteredConcepts: {
      type: [String],
      default: [],
    },
    revisionConcepts: {
      type: [String],
      default: [],
    },
    commonMistakes: {
      type: [String],
      default: [],
    },
    mistakeStats: {
      type: [mistakeStatSchema],
      default: [],
    },
    unresolvedQuestions: {
      type: [String],
      default: [],
    },
    strategyEvidence: {
      type: strategyEvidenceSchema,
      default: () => ({}),
    },
    totalMinutesSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    learningSpeed: {
      type: String,
      enum: ['steady', 'fast', 'deliberate'],
      default: 'steady',
    },
    streakDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
    lastConsolidatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const LearningProfile = mongoose.model<ILearningProfile>(
  'LearningProfile',
  learningProfileSchema,
);
