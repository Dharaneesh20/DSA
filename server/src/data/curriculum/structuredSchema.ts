import { z } from 'zod';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES, type KnowledgeLevel } from '../../constants/learning.js';

export const LESSON_SCHEMA_VERSION = 2;

export const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('paragraph'),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal('heading'),
    level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal('bullet_list'),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal('numbered_list'),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal('code'),
    language: z.string().min(1),
    code: z.string().min(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal('callout'),
    variant: z.enum(['info', 'tip', 'warning', 'mistake']),
    title: z.string().min(1),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal('table'),
    headers: z.array(z.string().min(1)).min(1),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    type: z.literal('math'),
    latex: z.string().min(1),
    display: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('diagram'),
    diagramType: z.literal('mermaid'),
    title: z.string().optional(),
    source: z.string().min(1),
  }),
  z.object({
    type: z.literal('visualization'),
    visualizationType: z.enum([
      'array',
      'string',
      'singly-linked-list',
      'doubly-linked-list',
      'circular-linked-list',
      'stack',
      'queue',
    ]),
    algorithm: z.string().min(1),
    inputSummary: z.string().optional(),
  }),
  z.object({
    type: z.literal('complexity_table'),
    entries: z
      .array(
        z.object({
          metric: z.string().min(1),
          notation: z.string().min(1),
          reasoning: z.string().min(1),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal('practice_problem'),
    title: z.string().min(1),
    slug: z.string().min(1),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']),
    url: z.string().url(),
    relatedConcept: z.string().min(1),
    recommendedOrder: z.number().int().positive(),
  }),
]);

export type ContentBlock = z.infer<typeof contentBlockSchema>;

export const sectionTypeSchema = z.enum([
  'overview',
  'objectives',
  'prerequisites',
  'explanation',
  'internal-working',
  'visualization',
  'algorithm',
  'dry-run',
  'code',
  'complexity',
  'optimization',
  'mistakes',
  'patterns',
  'practice',
  'assessment',
  'summary',
  'revision',
]);

export const structuredLessonSectionSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  type: sectionTypeSchema,
  title: z.string().min(1),
  blocks: z.array(contentBlockSchema),
});

export type StructuredLessonSection = z.infer<typeof structuredLessonSectionSchema>;

export const structuredLessonDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1),
  topic: z.string().min(1),
  lessonSlug: z.string().min(1),
  title: z.string().min(1),
  knowledgeLevel: z.enum(KNOWLEDGE_LEVELS),
  sections: z.array(structuredLessonSectionSchema).min(1),
});

export type StructuredLessonDocument = z.infer<typeof structuredLessonDocumentSchema>;

export const aiStructuredNotesSchema = z.object({
  schemaVersion: z.number().int().min(1).default(LESSON_SCHEMA_VERSION),
  title: z.string().min(1),
  knowledgeLevel: z.enum(KNOWLEDGE_LEVELS),
  preferredLanguage: z.enum(PROGRAMMING_LANGUAGES),
  sections: z
    .array(
      z.object({
        id: z.string().min(1),
        order: z.number().int().positive(),
        title: z.string().min(1),
        blocks: z.array(contentBlockSchema).min(1),
      }),
    )
    .min(1),
});

export type AiStructuredNotes = z.infer<typeof aiStructuredNotesSchema>;

/**
 * Normalizes raw LLM Markdown/text into clean blocks and repairs common
 * formatting issues (concatenated headings, missing blank lines, raw mermaid fences,
 * leaked plain-text UI labels).
 */
export function normalizeRawLessonText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\*\*BeginnerIntermediateExperienced\*\*/gi, '')
    .replace(/Beginner\s*Intermediate\s*Experienced/g, '')
    .replace(/←\s*Previous\s*Play\s*Next\s*→\s*Reset/gi, '')
    // Ensure headings start on their own line with a blank line before them
    .replace(/([^\n])(\s*)(#{1,4}\s+)/g, '$1\n\n$3')
    // Ensure fenced code blocks start on their own line
    .replace(/([^\n])(```[a-zA-Z0-9_+#.-]*)/g, '$1\n\n$2')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function parseMarkdownToBlocks(rawMarkdown: string): ContentBlock[] {
  const cleaned = normalizeRawLessonText(rawMarkdown);
  if (!cleaned) {
    return [{ type: 'paragraph', text: 'No study notes generated yet.' }];
  }

  const blocks: ContentBlock[] = [];
  const lines = cleaned.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block or Mermaid diagram
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_+#.-]*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1].toLowerCase();
      i += 1;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      const codeBody = codeLines.join('\n').trimEnd();
      if (codeBody) {
        if (lang === 'mermaid') {
          blocks.push({
            type: 'diagram',
            diagramType: 'mermaid',
            source: codeBody,
          });
        } else {
          blocks.push({
            type: 'code',
            language: lang || 'text',
            code: codeBody,
          });
        }
      }
      continue;
    }

    // Display math block $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push({
          type: 'math',
          latex: trimmed.slice(2, -2).trim(),
          display: true,
        });
        i += 1;
        continue;
      }
      i += 1;
      const mathLines: string[] = [];
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const last = lines[i].trim().replace(/\$\$$/, '');
        if (last) mathLines.push(last);
        i += 1;
      }
      const latex = mathLines.join('\n').trim();
      if (latex) {
        blocks.push({ type: 'math', latex, display: true });
      }
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const rawLevel = headingMatch[1].length;
      const level = (rawLevel <= 2 ? 2 : rawLevel === 3 ? 3 : 4) as 2 | 3 | 4;
      blocks.push({
        type: 'heading',
        level,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Bullet list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'bullet_list', items });
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'numbered_list', items });
      continue;
    }

    // Markdown table
    if (
      i + 1 < lines.length &&
      trimmed.startsWith('|') &&
      trimmed.endsWith('|') &&
      /^\|(\s*:?-{2,}:?\s*\|)+$/.test(lines[i + 1].trim())
    ) {
      const splitRow = (r: string) =>
        r
          .trim()
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());
      const headers = splitRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote -> callout
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({
        type: 'callout',
        variant: 'info',
        title: 'Note',
        text: quoteLines.join(' '),
      });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>\s?|```|\$\$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks.length > 0 ? blocks : [{ type: 'paragraph', text: cleaned }];
}

export function serializeStructuredNotesToMarkdown(notes: AiStructuredNotes): string {
  const out: string[] = [
    `# ${notes.title}`,
    `**Level:** ${notes.knowledgeLevel} | **Language:** ${notes.preferredLanguage}`,
    '',
  ];

  for (const section of notes.sections) {
    out.push(`## ${section.order}. ${section.title}`, '');
    for (const block of section.blocks) {
      switch (block.type) {
        case 'heading':
          out.push(`${'#'.repeat(block.level)} ${block.text}`, '');
          break;
        case 'paragraph':
          out.push(block.text, '');
          break;
        case 'bullet_list':
          for (const item of block.items) out.push(`- ${item}`);
          out.push('');
          break;
        case 'numbered_list':
          block.items.forEach((item, idx) => out.push(`${idx + 1}. ${item}`));
          out.push('');
          break;
        case 'code':
          out.push(`\`\`\`${block.language}`, block.code, '```', '');
          break;
        case 'math':
          out.push('$$', block.latex, '$$', '');
          break;
        case 'diagram':
          out.push('```mermaid', block.source, '```', '');
          break;
        case 'callout':
          out.push(`> **${block.title}:** ${block.text}`, '');
          break;
        case 'table':
          out.push(`| ${block.headers.join(' | ')} |`);
          out.push(`| ${block.headers.map(() => '---').join(' | ')} |`);
          for (const row of block.rows) {
            out.push(`| ${row.join(' | ')} |`);
          }
          out.push('');
          break;
        default:
          break;
      }
    }
  }

  return out.join('\n').trim() + '\n';
}

export function validateStructuredLesson(doc: unknown): {
  valid: boolean;
  errors: string[];
  data?: StructuredLessonDocument;
} {
  const parsed = structuredLessonDocumentSchema.safeParse(doc);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map((iss) => `${iss.path.join('.')}: ${iss.message}`),
    };
  }
  return { valid: true, errors: [], data: parsed.data };
}

export function isValidStructuredNotes(value: unknown): value is AiStructuredNotes {
  return aiStructuredNotesSchema.safeParse(value).success;
}

export function inferVisualizationType(topicSlug: string):
  | 'array'
  | 'string'
  | 'singly-linked-list'
  | 'doubly-linked-list'
  | 'circular-linked-list'
  | 'stack'
  | 'queue' {
  switch (topicSlug) {
    case 'strings':
      return 'string';
    case 'singly-linked-lists':
      return 'singly-linked-list';
    case 'doubly-linked-lists':
      return 'doubly-linked-list';
    case 'circular-linked-lists':
      return 'circular-linked-list';
    case 'stacks':
      return 'stack';
    case 'queues':
      return 'queue';
    default:
      return 'array';
  }
}

export function buildLevelAdaptationCallout(
  level: KnowledgeLevel,
  focusTitle: string,
  explanation: string,
  walkthrough: string,
): ContentBlock {
  return {
    type: 'callout',
    variant: 'info',
    title: `${level} Focus — ${focusTitle}`,
    text: `${explanation}\n\nWalkthrough: ${walkthrough}`,
  };
}
