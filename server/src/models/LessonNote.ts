import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type KnowledgeLevel,
  type ProgrammingLanguage,
} from '../constants/learning.js';

export interface ILessonNote extends Document {
  userId: Types.ObjectId;
  topicSlug: string;
  lessonSlug: string;
  filePath: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  modelUsed: string;
  generatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const lessonNoteSchema = new Schema<ILessonNote>(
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
    filePath: {
      type: String,
      required: true,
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
    modelUsed: {
      type: String,
      required: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

lessonNoteSchema.index({ userId: 1, topicSlug: 1, lessonSlug: 1 }, { unique: true });

export const LessonNote = mongoose.model<ILessonNote>('LessonNote', lessonNoteSchema);
