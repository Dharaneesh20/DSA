import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { PROGRAMMING_LANGUAGES, type ProgrammingLanguage } from '../constants/learning.js';

export interface ILessonHistory extends Document {
  userId: Types.ObjectId;
  topicId: Types.ObjectId | null;
  topicSlug: string;
  topicTitle: string;
  lessonId: Types.ObjectId | null;
  lessonTitle: string;
  problemId: Types.ObjectId | null;
  status: 'started' | 'in_progress' | 'completed';
  completedSections: string[];
  lastSectionId: string | null;
  assessmentScore: number | null;
  assessmentPassed: boolean | null;
  revisionStatus: 'none' | 'needed' | 'reviewed';
  languageUsed: ProgrammingLanguage;
  startedAt: Date;
  completedAt: Date | null;
  durationMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const lessonHistorySchema = new Schema<ILessonHistory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Prepared relationships for future Topic, Lesson, and Problem models
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    topicSlug: {
      type: String,
      required: true,
      trim: true,
    },
    topicTitle: {
      type: String,
      required: true,
      trim: true,
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
      default: null,
    },
    lessonTitle: {
      type: String,
      required: true,
      trim: true,
    },
    problemId: {
      type: Schema.Types.ObjectId,
      ref: 'Problem',
      default: null,
    },
    status: {
      type: String,
      enum: ['started', 'in_progress', 'completed'],
      default: 'started',
    },
    completedSections: {
      type: [String],
      default: [],
    },
    lastSectionId: {
      type: String,
      default: null,
    },
    assessmentScore: {
      type: Number,
      default: null,
    },
    assessmentPassed: {
      type: Boolean,
      default: null,
    },
    revisionStatus: {
      type: String,
      enum: ['none', 'needed', 'reviewed'],
      default: 'none',
    },
    languageUsed: {
      type: String,
      enum: PROGRAMMING_LANGUAGES,
      required: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

lessonHistorySchema.index({ userId: 1, updatedAt: -1 });

export const LessonHistory = mongoose.model<ILessonHistory>(
  'LessonHistory',
  lessonHistorySchema,
);
