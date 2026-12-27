import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IPerformanceEvent extends Document {
  userId: Types.ObjectId;
  eventType: 'lesson_completed' | 'study_session' | 'problem_attempt';
  topicSlug: string;
  lessonSlug: string;
  problemSlug: string | null;
  passed: boolean | null;
  durationMinutes: number;
  mistakeTag: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const performanceEventSchema = new Schema<IPerformanceEvent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      enum: ['lesson_completed', 'study_session', 'problem_attempt'],
      required: true,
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
      default: null,
    },
    passed: {
      type: Boolean,
      default: null,
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    mistakeTag: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

performanceEventSchema.index({ userId: 1, createdAt: 1 });

export const PerformanceEvent = mongoose.model<IPerformanceEvent>(
  'PerformanceEvent',
  performanceEventSchema,
);
