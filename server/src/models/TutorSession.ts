import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { EXPLANATION_STYLES, type ExplanationStyle } from '../constants/learning.js';

export type StageStatus = 'pending' | 'active' | 'completed' | 'failed';
export type ToolEventStatus = 'running' | 'success' | 'error';
export type TutorMessageStatus = 'streaming' | 'completed' | 'failed' | 'cancelled';

export interface ITutorSourceRef {
  title: string;
  url: string;
  domain?: string;
  faviconUrl?: string | null;
  snippet?: string;
  sourceType?: 'search' | 'webpage';
  fetched?: boolean;
  fetchedAt?: Date | null;
}

export interface ITutorReasoningStage {
  id: string;
  title: string;
  status: StageStatus;
  startedAt?: Date;
  completedAt?: Date;
}

export interface ITutorReasoning {
  summary: string;
  stages: ITutorReasoningStage[];
}

export interface ITutorToolEvent {
  toolCallId: string;
  toolName: string;
  status: ToolEventStatus;
  detail?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export interface ITutorMessage {
  messageId?: string;
  role: 'user' | 'assistant';
  content: string;
  strategyUsed?: ExplanationStyle;
  model?: {
    provider: 'lm-studio';
    modelId: string | null;
  };
  context?: {
    topic: string;
    language: string;
    teachingStrategy: string;
  };
  reasoning?: ITutorReasoning;
  toolEvents?: ITutorToolEvent[];
  sources?: ITutorSourceRef[];
  status?: TutorMessageStatus;
  tokenCount: number;
  createdAt: Date;
  completedAt?: Date;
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
    domain: { type: String },
    faviconUrl: { type: String, default: null },
    snippet: { type: String, default: '' },
    sourceType: { type: String, enum: ['search', 'webpage'], default: 'search' },
    fetched: { type: Boolean, default: false },
    fetchedAt: { type: Date, default: null },
  },
  { _id: false },
);

const tutorReasoningStageSchema = new Schema<ITutorReasoningStage>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'failed'],
      default: 'pending',
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { _id: false },
);

const tutorReasoningSchema = new Schema<ITutorReasoning>(
  {
    summary: { type: String, default: '' },
    stages: { type: [tutorReasoningStageSchema], default: [] },
  },
  { _id: false },
);

const tutorToolEventSchema = new Schema<ITutorToolEvent>(
  {
    toolCallId: { type: String, required: true },
    toolName: { type: String, required: true },
    status: {
      type: String,
      enum: ['running', 'success', 'error'],
      default: 'running',
    },
    detail: { type: String },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { _id: false },
);

const tutorMessageSchema = new Schema<ITutorMessage>(
  {
    messageId: { type: String },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      default: '',
    },
    strategyUsed: {
      type: String,
      enum: EXPLANATION_STYLES,
    },
    model: {
      provider: { type: String, enum: ['lm-studio'], default: 'lm-studio' },
      modelId: { type: String, default: null },
    },
    context: {
      topic: { type: String },
      language: { type: String },
      teachingStrategy: { type: String },
    },
    reasoning: {
      type: tutorReasoningSchema,
      default: undefined,
    },
    toolEvents: {
      type: [tutorToolEventSchema],
      default: [],
    },
    sources: {
      type: [tutorSourceRefSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['streaming', 'completed', 'failed', 'cancelled'],
      default: 'completed',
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
    completedAt: {
      type: Date,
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

export const TutorSession = mongoose.model<ITutorSession>('TutorSession', tutorSessionSchema);
