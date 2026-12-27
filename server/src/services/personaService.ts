import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import type {
  ExplanationDepth,
  ExplanationStyle,
  KnowledgeLevel,
  ProgrammingLanguage,
} from '../constants/learning.js';

export interface PersonaInitInput {
  userId: string;
  username: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
  preferredExplanationStyle: ExplanationStyle;
  explanationDepth: ExplanationDepth;
}

export function getPersonaAbsolutePath(userId: string): string {
  const safeUserId = path.basename(userId);
  return path.join(env.RESOLVED_STORAGE_ROOT, 'users', safeUserId, 'persona.md');
}

export function getPersonaRelativePath(userId: string): string {
  const safeUserId = path.basename(userId);
  return path.posix.join('storage', 'users', safeUserId, 'persona.md');
}

export async function initPersonaFile(input: PersonaInitInput): Promise<string> {
  const filePath = getPersonaAbsolutePath(input.userId);
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  const now = new Date().toISOString();
  const content = `# Student Learning Persona

- **User ID**: ${input.userId}
- **Username**: ${input.username}
- **Created At**: ${now}
- **Last Updated**: ${now}

## Core Preferences

- **Initial Knowledge Level**: ${input.knowledgeLevel}
- **Selected Programming Language**: ${input.preferredLanguage}
- **Preferred Explanation Style**: ${input.preferredExplanationStyle}
- **Explanation Depth**: ${input.explanationDepth}
- **Learning Speed**: steady

## Mastery & Revision

- **Concepts Mastered**: None recorded yet
- **Concepts Requiring Revision**: None recorded yet
- **Common Coding Mistakes**: None recorded yet

## Historical Performance Summaries

- ${now}: Account initialized (${input.knowledgeLevel}, ${input.preferredLanguage}).
`;

  await fs.writeFile(filePath, content, 'utf8');
  return getPersonaRelativePath(input.userId);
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
  const filePath = getPersonaAbsolutePath(userId);
  try {
    let content = await fs.readFile(filePath, 'utf8');
    const now = new Date().toISOString();

    content = content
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

    await fs.writeFile(filePath, content, 'utf8');
  } catch (err) {
    // If file does not exist yet (e.g. storage was cleared), recreate cleanly
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      await initPersonaFile({
        userId,
        username: updates.username,
        knowledgeLevel: updates.knowledgeLevel,
        preferredLanguage: updates.preferredLanguage,
        preferredExplanationStyle: updates.preferredExplanationStyle,
        explanationDepth: updates.explanationDepth,
      });
      return;
    }
    throw err;
  }
}
