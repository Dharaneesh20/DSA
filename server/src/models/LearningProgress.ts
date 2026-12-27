import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ITopicProgressItem {
  topicId?: Types.ObjectId | null;
  topicSlug: string;
  topicTitle: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completionPercent: number;
  lastLessonId?: Types.ObjectId | null;
  updatedAt: Date;
}

export interface ILearningProgress extends Document {
  userId: Types.ObjectId;
  currentTopicId: Types.ObjectId | null;
  currentTopicSlug: string | null;
  currentTopicTitle: string | null;
  completedTopicsCount: number;
  totalLessonsCompleted: number;
  totalProblemsSolved: number;
  overallCompletionPercent: number;
  topicProgress: ITopicProgressItem[];
  createdAt: Date;
  updatedAt: Date;
}

const topicProgressItemSchema = new Schema<ITopicProgressItem>(
  {
    // Prepared for future Topic / Lesson models
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    topicSlug: { type: String, required: true, trim: true },
    topicTitle: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    completionPercent: { type: Number, default: 0, min: 0, max: 100 },
    lastLessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const learningProgressSchema = new Schema<ILearningProgress>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    currentTopicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      default: null,
    },
    currentTopicSlug: {
      type: String,
      default: null,
    },
    currentTopicTitle: {
      type: String,
      default: null,
    },
    completedTopicsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalLessonsCompleted: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalProblemsSolved: {
      type: Number,
      default: 0,
      min: 0,
    },
    overallCompletionPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    topicProgress: {
      type: [topicProgressItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const LearningProgress = mongoose.model<ILearningProgress>(
  'LearningProgress',
  learningProgressSchema,
);
