import type { TutorSourceRef } from '../../api/tutorClient';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface ResponseProps {
  content: string;
  sources?: TutorSourceRef[];
}

/**
 * Links inline numeric citations like [1] or [2] to verified SearXNG source
 * URLs without breaking fenced code blocks.
 */
function injectVerifiedCitations(markdown: string, sources: TutorSourceRef[]): string {
  if (!sources || sources.length === 0) return markdown;

  const lines = markdown.split('\n');
  let inFence = false;

  return lines
    .map((line) => {
      if (line.trim().startsWith('```')) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      return line.replace(/\[(\d+)\](?!\()/g, (full, numStr) => {
        const idx = Number(numStr) - 1;
        const src = sources[idx];
        return src ? `[${numStr}](${src.url})` : full;
      });
    })
    .join('\n');
}

export function Response({ content, sources = [] }: ResponseProps) {
  const enriched = injectVerifiedCitations(content, sources);
  return <MarkdownRenderer content={enriched} />;
}
