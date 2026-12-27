import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  EXPLANATION_DEPTHS,
  EXPLANATION_STYLES,
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type ExplanationDepth,
  type ExplanationStyle,
  type KnowledgeLevel,
  type ProgrammingLanguage,
} from '../constants/learning.js';

export interface IUserPreferences extends Document {
  userId: Types.ObjectId;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  preferredExplanationStyle: ExplanationStyle;
  explanationDepth: ExplanationDepth;
  leetcodeUsername?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const userPreferencesSchema = new Schema<IUserPreferences>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    knowledgeLevel: {
      type: String,
      enum: KNOWLEDGE_LEVELS,
      required: true,
    },
    preferredLanguage: {
      type: String,
      enum: PROGRAMMING_LANGUAGES,
      required: true,
    },
    preferredExplanationStyle: {
      type: String,
      enum: EXPLANATION_STYLES,
      default: 'adaptive',
    },
    explanationDepth: {
      type: String,
      enum: EXPLANATION_DEPTHS,
      default: 'balanced',
    },
    leetcodeUsername: {
      type: String,
      trim: true,
      maxlength: 40,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const UserPreferences = mongoose.model<IUserPreferences>(
  'UserPreferences',
  userPreferencesSchema,
);
