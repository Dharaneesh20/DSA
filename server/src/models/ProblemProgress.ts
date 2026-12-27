import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IProblemProgress extends Document {
  userId: Types.ObjectId;
  topicSlug: string;
  lessonSlug: string;
  problemSlug: string;
  status: 'not_started' | 'completed';
  attemptsCount: number;
  failedAttemptsCount: number;
  totalTimeMinutes: number;
  notes: string;
  lastAttemptAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const problemProgressSchema = new Schema<IProblemProgress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    topicSlug: {
      type: String,
      required: true,
      trim: true,
    },
    lessonSlug: {
      type: String,
      required: true,
      trim: true,
    },
    problemSlug: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['not_started', 'completed'],
      default: 'not_started',
    },
    attemptsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    failedAttemptsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalTimeMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: '',
      maxlength: 4000,
    },
    lastAttemptAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

problemProgressSchema.index(
  { userId: 1, topicSlug: 1, problemSlug: 1 },
  { unique: true },
);

export const ProblemProgress = mongoose.model<IProblemProgress>(
  'ProblemProgress',
  problemProgressSchema,
);
