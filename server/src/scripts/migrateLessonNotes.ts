import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import {
  aiStructuredNotesSchema,
  LESSON_SCHEMA_VERSION,
  parseMarkdownToBlocks,
  serializeStructuredNotesToMarkdown,
} from '../data/curriculum/structuredSchema.js';
import { LessonNote } from '../models/LessonNote.js';
import { connectMongo, disconnectMongo } from '../services/mongoManager.js';

interface BackupEntry {
  _id: string;
  userId: string;
  topicSlug: string;
  lessonSlug: string;
  filePath: string;
  schemaVersion?: number;
  knowledgeLevel: string;
  preferredLanguage: string;
  structuredContent?: unknown;
  modelUsed: string;
  generatedAt: string;
  markdownContent: string | null;
}

async function runMigration() {
  await connectMongo();
  const rollbackFlagIdx = process.argv.indexOf('--rollback');

  if (rollbackFlagIdx !== -1) {
    const backupPath = process.argv[rollbackFlagIdx + 1];
    if (!backupPath) {
      throw new Error('Provide backup file path after --rollback');
    }
    const raw = await fs.readFile(path.resolve(backupPath), 'utf8');
    const entries = JSON.parse(raw) as BackupEntry[];
    for (const entry of entries) {
      await LessonNote.findByIdAndUpdate(
        entry._id,
        {
          $set: {
            filePath: entry.filePath,
            schemaVersion: entry.schemaVersion ?? 1,
            knowledgeLevel: entry.knowledgeLevel,
            preferredLanguage: entry.preferredLanguage,
            structuredContent: entry.structuredContent,
            modelUsed: entry.modelUsed,
            generatedAt: new Date(entry.generatedAt),
          },
        },
        { upsert: true },
      );
      if (entry.markdownContent !== null) {
        const absFile = path.resolve(env.RESOLVED_STORAGE_ROOT, '..', entry.filePath);
        await fs.mkdir(path.dirname(absFile), { recursive: true });
        await fs.writeFile(absFile, entry.markdownContent, 'utf8');
      }
    }
    console.log(JSON.stringify({ ok: true, rolledBack: entries.length, backupPath }, null, 2));
    return;
  }

  const notes = await LessonNote.find({}).lean();
  const backupDir = path.resolve(env.RESOLVED_STORAGE_ROOT, 'backups');
  await fs.mkdir(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `lesson-notes-${Date.now()}.json`);

  const backupEntries: BackupEntry[] = [];
  for (const note of notes) {
    const absPath = path.resolve(env.RESOLVED_STORAGE_ROOT, '..', note.filePath);
    let markdownContent: string | null = null;
    try {
      markdownContent = await fs.readFile(absPath, 'utf8');
    } catch {
      markdownContent = null;
    }
    backupEntries.push({
      _id: String(note._id),
      userId: String(note.userId),
      topicSlug: note.topicSlug,
      lessonSlug: note.lessonSlug,
      filePath: note.filePath,
      schemaVersion: note.schemaVersion,
      knowledgeLevel: note.knowledgeLevel,
      preferredLanguage: note.preferredLanguage,
      structuredContent: note.structuredContent,
      modelUsed: note.modelUsed,
      generatedAt: new Date(note.generatedAt).toISOString(),
      markdownContent,
    });
  }

  await fs.writeFile(backupFile, JSON.stringify(backupEntries, null, 2), 'utf8');

  // Drop legacy 3-field unique index if present so per-level index can exist
  try {
    await LessonNote.collection.dropIndex('userId_1_topicSlug_1_lessonSlug_1');
  } catch {
    // Index may not exist
  }
  await LessonNote.syncIndexes();

  let migratedCount = 0;
  for (const entry of backupEntries) {
    const blocks = parseMarkdownToBlocks(entry.markdownContent ?? '');
    const candidate = {
      schemaVersion: LESSON_SCHEMA_VERSION,
      title: `${entry.lessonSlug} — ${entry.knowledgeLevel} Study Notes`,
      knowledgeLevel: entry.knowledgeLevel,
      preferredLanguage: entry.preferredLanguage,
      sections: [
        {
          id: 'ai-study-notes',
          order: 1,
          title: `${entry.knowledgeLevel} Study Notes (${entry.preferredLanguage})`,
          blocks,
        },
      ],
    };

    const validated = aiStructuredNotesSchema.parse(candidate);
    const cleanMd = serializeStructuredNotesToMarkdown(validated);
    const newRelPath = path.posix.join(
      'storage',
      'users',
      entry.userId,
      'lessons',
      path.basename(entry.topicSlug),
      `${path.basename(entry.lessonSlug)}.${entry.knowledgeLevel.toLowerCase()}.md`,
    );
    const newAbsPath = path.resolve(env.RESOLVED_STORAGE_ROOT, '..', newRelPath);
    await fs.mkdir(path.dirname(newAbsPath), { recursive: true });
    await fs.writeFile(newAbsPath, cleanMd, 'utf8');

    await LessonNote.findByIdAndUpdate(entry._id, {
      $set: {
        schemaVersion: LESSON_SCHEMA_VERSION,
        filePath: newRelPath,
        structuredContent: validated,
      },
    });
    migratedCount += 1;
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        backupFile,
        totalInspected: notes.length,
        migratedCount,
      },
      null,
      2,
    ),
  );
}

runMigration()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo();
  });
