import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { EXPLANATION_STYLES, type ExplanationStyle } from '../constants/learning.js';

export interface ITutorSourceRef {
  title: string;
  url: string;
}

export interface ITutorMessage {
  role: 'user' | 'assistant';
  content: string;
  strategyUsed?: ExplanationStyle;
  sources?: ITutorSourceRef[];
  tokenCount: number;
  createdAt: Date;
}

export interface ITutorSession extends Document {
  userId: Types.ObjectId;
  topicSlug: string;
  topicTitle: string;
  activeStrategy: ExplanationStyle;
  summary: string;
  summarizedMessageCount: number;
  totalTokensUsed: number;
  messages: ITutorMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const tutorSourceRefSchema = new Schema<ITutorSourceRef>(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false },
);

const tutorMessageSchema = new Schema<ITutorMessage>(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    strategyUsed: {
      type: String,
      enum: EXPLANATION_STYLES,
    },
    sources: {
      type: [tutorSourceRefSchema],
      default: [],
    },
    tokenCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const tutorSessionSchema = new Schema<ITutorSession>(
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
      index: true,
    },
    topicTitle: {
      type: String,
      required: true,
      trim: true,
    },
    activeStrategy: {
      type: String,
      enum: EXPLANATION_STYLES,
      default: 'adaptive',
    },
    summary: {
      type: String,
      default: '',
    },
    summarizedMessageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalTokensUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
    messages: {
      type: [tutorMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

tutorSessionSchema.index({ userId: 1, updatedAt: -1 });

export const TutorSession = mongoose.model<ITutorSession>(
  'TutorSession',
  tutorSessionSchema,
);
