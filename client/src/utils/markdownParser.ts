export type ParsedMarkdownBlock =
  | { type: 'hr' }
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'paragraph'; lines: string[] }
  | { type: 'bullet_list'; items: string[] }
  | { type: 'numbered_list'; items: string[] }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'mermaid'; source: string }
  | { type: 'math'; latex: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'details'; summary: string; body: string };

/**
 * Normalizes malformed Markdown/LLM output without collapsing newlines or
 * touching fenced code blocks.
 */
export function normalizeMarkdownInput(raw: string): string {
  const normalizedLines: string[] = [];
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    let line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      normalizedLines.push(line);
      continue;
    }

    if (inFence) {
      normalizedLines.push(line);
      continue;
    }

    // Strip leaked UI control / concatenated level artifacts outside code blocks
    line = line
      .replace(/\*\*BeginnerIntermediateExperienced\*\*/gi, '')
      .replace(/Beginner\s*Intermediate\s*Experienced/g, '')
      .replace(/←\s*Previous\s*Play\s*Next\s*→\s*Reset/gi, '');

    // Separate inline concatenated headings (e.g. "text.## Next Heading")
    line = line.replace(/([^\n#\s])(\s*)(#{1,4}\s+)/g, '$1\n\n$3');

    normalizedLines.push(line);
  }

  return normalizedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|(\s*:?-{2,}:?\s*\|)+$/.test(trimmed);
}

function splitTableCells(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .split('|')
    .map((cell) => cell.trim());
}

/**
 * Strips potentially unsafe HTML tags while preserving safe inline text.
 */
export function sanitizePlainHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, '');
}

export function parseMarkdownAst(rawContent: string): ParsedMarkdownBlock[] {
  const content = normalizeMarkdownInput(rawContent);
  if (!content) return [];

  const lines = content.split('\n');
  const blocks: ParsedMarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block (including ```mermaid)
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
      const codeBody = codeLines.join('\n').replace(/\n$/, '');
      if (lang === 'mermaid') {
        blocks.push({ type: 'mermaid', source: codeBody });
      } else {
        blocks.push({ type: 'code', language: lang || 'code', code: codeBody });
      }
      continue;
    }

    // Display math block ($$...$$ or \[...\])
    if (trimmed.startsWith('$$') || trimmed.startsWith('\\[')) {
      const isDollar = trimmed.startsWith('$$');
      const closeToken = isDollar ? '$$' : '\\]';
      const openLen = 2;

      if (trimmed.endsWith(closeToken) && trimmed.length > openLen * 2) {
        blocks.push({
          type: 'math',
          latex: trimmed.slice(openLen, -openLen).trim(),
        });
        i += 1;
        continue;
      }

      i += 1;
      const mathLines: string[] = [];
      const firstRest = trimmed.slice(openLen).trim();
      if (firstRest) mathLines.push(firstRest);

      while (i < lines.length && !lines[i].trim().endsWith(closeToken)) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const last = lines[i].trim().slice(0, -openLen).trim();
        if (last) mathLines.push(last);
        i += 1;
      }
      const latex = mathLines.join('\n').trim();
      if (latex) {
        blocks.push({ type: 'math', latex });
      }
      continue;
    }

    // Safe <details><summary>...</summary>...</details> block
    if (trimmed.toLowerCase().startsWith('<details>')) {
      const detailLines: string[] = [line];
      i += 1;
      while (i < lines.length && !lines[i].toLowerCase().includes('</details>')) {
        detailLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        detailLines.push(lines[i]);
        i += 1;
      }
      const joined = detailLines.join('\n');
      const summaryMatch = joined.match(/<summary>([\s\S]*?)<\/summary>/i);
      const summary = summaryMatch ? sanitizePlainHtml(summaryMatch[1]).trim() : 'Show Answer';
      const bodyRaw = joined
        .replace(/<\/?details>/gi, '')
        .replace(/<summary>[\s\S]*?<\/summary>/gi, '')
        .trim();
      blocks.push({
        type: 'details',
        summary,
        body: sanitizePlainHtml(bodyRaw),
      });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({
        type: 'heading',
        level,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Markdown Table
    if (i + 1 < lines.length && isTableRow(lines[i]) && isTableSeparator(lines[i + 1])) {
      const headers = splitTableCells(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(splitTableCells(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // Unordered list (supports indented continuation lines like $$math$$ or wrapped lines)
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const curTrim = lines[i].trim();
        if (/^[-*+]\s+/.test(curTrim)) {
          items.push(curTrim.replace(/^[-*+]\s+/, ''));
          i += 1;
        } else if (
          items.length > 0 &&
          /^\s{2,}\S/.test(lines[i]) &&
          !curTrim.startsWith('```') &&
          !curTrim.startsWith('$$')
        ) {
          items[items.length - 1] += ` ${curTrim}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'bullet_list', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const curTrim = lines[i].trim();
        if (/^\d+\.\s+/.test(curTrim)) {
          items.push(curTrim.replace(/^\d+\.\s+/, ''));
          i += 1;
        } else if (
          items.length > 0 &&
          /^\s{2,}\S/.test(lines[i]) &&
          !curTrim.startsWith('```') &&
          !curTrim.startsWith('$$')
        ) {
          items[items.length - 1] += ` ${curTrim}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'numbered_list', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>\s?|```|\$\$|\\\[|<details>|(-{3,}|\*{3,}|_{3,})$)/i.test(
        lines[i].trim(),
      ) &&
      !(i + 1 < lines.length && isTableRow(lines[i]) && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(sanitizePlainHtml(lines[i]));
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', lines: paraLines });
    } else {
      i += 1;
    }
  }

  return blocks;
}
