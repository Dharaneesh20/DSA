import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import type {
  ExplanationDepth,
  ExplanationStyle,
  KnowledgeLevel,
  ProgrammingLanguage,
} from '../constants/learning.js';
import { AppError } from '../middleware/errorHandler.js';

export interface PersonaInitInput {
  userId: string;
  username: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  preferredExplanationStyle: ExplanationStyle;
  explanationDepth: ExplanationDepth;
}

export interface PersonaSyncInput {
  userId: string;
  username: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  preferredExplanationStyle: ExplanationStyle;
  explanationDepth: ExplanationDepth;
  learningSpeed: string;
  masteredConcepts: string[];
  weakConcepts: string[];
  mistakes: string[];
  historyEntry?: string;
  recommendations: string[];
}

function assertSafeUserId(userId: string): string {
  const trimmed = userId.trim();
  if (!/^[a-fA-F0-9]{24}$/.test(trimmed)) {
    throw new AppError('Invalid student identifier for persona access.', 400, 'INVALID_USER_ID');
  }
  return trimmed;
}

export function getPersonaAbsolutePath(userId: string): string {
  const safeId = assertSafeUserId(userId);
  const usersRoot = path.resolve(env.RESOLVED_STORAGE_ROOT, 'users');
  const targetPath = path.resolve(usersRoot, safeId, 'persona.md');

  if (!targetPath.startsWith(`${usersRoot}${path.sep}`)) {
    throw new AppError('Forbidden persona file path.', 403, 'FORBIDDEN_PATH');
  }
  return targetPath;
}

export function getPersonaRelativePath(userId: string): string {
  const safeId = assertSafeUserId(userId);
  return path.posix.join('storage', 'users', safeId, 'persona.md');
}

function formatBulletList(items: string[], fallback: string): string {
  if (items.length === 0) return `- ${fallback}`;
  return items.map((item) => `- ${item}`).join('\n');
}

function buildPersonaDocument(
  input: PersonaInitInput & {
    createdAt: string;
    updatedAt: string;
    learningSpeed: string;
    masteredConcepts: string[];
    weakConcepts: string[];
    mistakes: string[];
    historyLines: string[];
    recommendations: string[];
  },
): string {
  return `# Student Learning Persona

## Student Profile

- **User ID**: ${input.userId}
- **Username**: ${input.username}
- **Created At**: ${input.createdAt}
- **Last Updated**: ${input.updatedAt}

## Learning Preferences

- **Initial Knowledge Level**: ${input.knowledgeLevel}
- **Selected Programming Language**: ${input.preferredLanguage}
- **Preferred Explanation Style**: ${input.preferredExplanationStyle}
- **Explanation Depth**: ${input.explanationDepth}
- **Learning Speed**: ${input.learningSpeed}

## Mastered Concepts

${formatBulletList(input.masteredConcepts, 'None recorded yet')}

## Weak Concepts

${formatBulletList(input.weakConcepts, 'None recorded yet')}

## Mistakes

${formatBulletList(input.mistakes, 'None recorded yet')}

## Learning History

${formatBulletList(input.historyLines, `${input.createdAt}: Account initialized (${input.knowledgeLevel}, ${input.preferredLanguage}).`)}

## Recommendations

${formatBulletList(input.recommendations, `Start with ${input.knowledgeLevel}-level fundamentals in ${input.preferredLanguage}.`)}
`;
}

export async function initPersonaFile(input: PersonaInitInput): Promise<string> {
  const filePath = getPersonaAbsolutePath(input.userId);
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  const now = new Date().toISOString();
  const content = buildPersonaDocument({
    ...input,
    createdAt: now,
    updatedAt: now,
    learningSpeed: 'steady',
    masteredConcepts: [],
    weakConcepts: [],
    mistakes: [],
    historyLines: [`${now}: Account initialized (${input.knowledgeLevel}, ${input.preferredLanguage}).`],
    recommendations: [
      `Begin with ${input.knowledgeLevel}-level DSA topics using ${input.preferredLanguage}.`,
    ],
  });

  await fs.writeFile(filePath, content, 'utf8');
  return getPersonaRelativePath(input.userId);
}

export async function readPersonaMarkdown(userId: string): Promise<string> {
  const filePath = getPersonaAbsolutePath(userId);
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return '';
    }
    throw err;
  }
}

function extractHistoryLines(existingMarkdown: string): string[] {
  const match = existingMarkdown.match(
    /## (?:Learning History|Historical Performance Summaries)\s*\n([\s\S]*?)(?=\n## |\s*$)/,
  );
  if (!match?.[1]) return [];
  return match[1]
    .split('\n')
    .map((line) => line.replace(/^- /, '').trim())
    .filter((line) => line.length > 0 && line !== 'None recorded yet');
}

function extractCreatedAt(existingMarkdown: string, fallback: string): string {
  const match = existingMarkdown.match(/^- \*\*Created At\*\*: (.+)$/m);
  return match?.[1]?.trim() || fallback;
}

export async function syncPersonaFromProfile(input: PersonaSyncInput): Promise<void> {
  const filePath = getPersonaAbsolutePath(input.userId);
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  const existing = await readPersonaMarkdown(input.userId);
  const now = new Date().toISOString();
  const createdAt = existing ? extractCreatedAt(existing, now) : now;
  const historyLines = existing ? extractHistoryLines(existing) : [];

  if (input.historyEntry) {
    historyLines.push(`${now}: ${input.historyEntry}`);
  }

  // Keep the most recent 25 history lines to prevent unbounded growth
  const trimmedHistory = historyLines.slice(-25);

  const content = buildPersonaDocument({
    userId: input.userId,
    username: input.username,
    knowledgeLevel: input.knowledgeLevel,
    preferredLanguage: input.preferredLanguage,
    preferredExplanationStyle: input.preferredExplanationStyle,
    explanationDepth: input.explanationDepth,
    createdAt,
    updatedAt: now,
    learningSpeed: input.learningSpeed,
    masteredConcepts: input.masteredConcepts,
    weakConcepts: input.weakConcepts,
    mistakes: input.mistakes,
    historyLines: trimmedHistory,
    recommendations: input.recommendations,
  });

  await fs.writeFile(filePath, content, 'utf8');
}

export async function updatePersonaPreferences(
  userId: string,
  updates: {
    username: string;
    knowledgeLevel: KnowledgeLevel;
    preferredLanguage: ProgrammingLanguage;
    preferredExplanationStyle: ExplanationStyle;
    explanationDepth: ExplanationDepth;
  },
): Promise<void> {
  const existing = await readPersonaMarkdown(userId);
  if (!existing) {
    await initPersonaFile({
      userId,
      ...updates,
    });
    return;
  }

  const now = new Date().toISOString();
  const updated = existing
    .replace(/^- \*\*Last Updated\*\*: .*$/m, `- **Last Updated**: ${now}`)
    .replace(
      /^- \*\*Initial Knowledge Level\*\*: .*$/m,
      `- **Initial Knowledge Level**: ${updates.knowledgeLevel}`,
    )
    .replace(
      /^- \*\*Selected Programming Language\*\*: .*$/m,
      `- **Selected Programming Language**: ${updates.preferredLanguage}`,
    )
    .replace(
      /^- \*\*Preferred Explanation Style\*\*: .*$/m,
      `- **Preferred Explanation Style**: ${updates.preferredExplanationStyle}`,
    )
    .replace(
      /^- \*\*Explanation Depth\*\*: .*$/m,
      `- **Explanation Depth**: ${updates.explanationDepth}`,
    );

  const filePath = getPersonaAbsolutePath(userId);
  await fs.writeFile(filePath, updated, 'utf8');
}
