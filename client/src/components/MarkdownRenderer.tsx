import { Fragment, useState, type ReactNode } from 'react';
import { MathRenderer } from './MathRenderer';

interface MarkdownRendererProps {
  content: string;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-white/10 bg-[#050811]">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-slate-400">
        <span className="font-mono lowercase text-cyan-200/90">{language || 'code'}</span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded px-2 py-0.5 text-[11px] text-slate-400 transition hover:bg-white/10 hover:text-slate-100"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function isSafeLink(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches inline code, inline math ($...$ or \(...\)), bold, italic, strikethrough, or links
  const tokenRegex =
    /(`[^`\n]+`|\\\([^)\n]+\\\)|\$(?!\s)([^$\n]*?\S)\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|~~[^~\n]+~~|\[[^\]\n]+\]\([^)\s]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `inline-${keyIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-cyan-200"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      nodes.push(<MathRenderer key={key} latex={token.slice(2, -2)} display={false} />);
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(<MathRenderer key={key} latex={token.slice(1, -1)} display={false} />);
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {renderInline(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-slate-200">
          {renderInline(token.slice(1, -1))}
        </em>,
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      nodes.push(
        <del key={key} className="text-slate-400 line-through">
          {token.slice(2, -2)}
        </del>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)$/);
      if (linkMatch && isSafeLink(linkMatch[2])) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:text-cyan-200"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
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

function renderMarkdownBlocks(markdown: string, keyPrefix: string): ReactNode[] {
  const lines = markdown.split(/\r?\n/);
  const elements: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      elements.push(<hr key={`${keyPrefix}-hr-${i}`} className="my-3 border-white/10" />);
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingContent = renderInline(headingMatch[2]);
      const cls =
        level === 1
          ? 'mt-3 mb-1.5 text-base font-semibold text-white'
          : level === 2
            ? 'mt-3 mb-1.5 text-sm font-semibold text-indigo-200'
            : 'mt-2.5 mb-1 text-sm font-semibold text-slate-100';
      elements.push(
        <div key={`${keyPrefix}-h-${i}`} className={cls}>
          {headingContent}
        </div>,
      );
      i += 1;
      continue;
    }

    // Markdown Table
    if (
      i + 1 < lines.length &&
      isTableRow(lines[i]) &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableCells(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(splitTableCells(lines[i]));
        i += 1;
      }

      elements.push(
        <div
          key={`${keyPrefix}-tbl-${i}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-white/10"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-white/[0.04] text-slate-200">
              <tr>
                {headers.map((cell, idx) => (
                  <th key={idx} className="border-b border-white/10 px-3 py-2 font-semibold">
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-300">
              {rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      elements.push(
        <blockquote
          key={`${keyPrefix}-bq-${i}`}
          className="my-2 border-l-2 border-indigo-400/50 bg-indigo-500/5 py-1 pl-3 text-slate-300"
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      elements.push(
        <ul key={`${keyPrefix}-ul-${i}`} className="my-1.5 list-disc space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol key={`${keyPrefix}-ol-${i}`} className="my-1.5 list-decimal space-y-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>\s?|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i].trim()) &&
      !(i + 1 < lines.length && isTableRow(lines[i]) && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    elements.push(
      <p key={`${keyPrefix}-p-${i}`} className="my-1.5 leading-relaxed">
        {paraLines.map((pl, idx) => (
          <Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInline(pl)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return elements;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  // Split around fenced code blocks and display math blocks ($$...$$ or \[...\])
  const segments: Array<{ type: 'text' | 'code' | 'math'; value: string; lang?: string }> = [];
  const blockRegex =
    /```([a-zA-Z0-9_+#.-]*)\r?\n([\s\S]*?)(?:```|$)|\$\$([\s\S]*?)(?:\$\$|$)|\\\[([\s\S]*?)(?:\\\]|$)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: content.slice(lastIndex, match.index),
      });
    }

    if (match[2] !== undefined) {
      segments.push({
        type: 'code',
        lang: match[1] || '',
        value: match[2].replace(/\n$/, ''),
      });
    } else {
      const mathBody = match[3] ?? match[4] ?? '';
      segments.push({
        type: 'math',
        value: mathBody,
      });
    }
    lastIndex = blockRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({
      type: 'text',
      value: content.slice(lastIndex),
    });
  }

  return (
    <div className="space-y-1 text-sm text-slate-200">
      {segments.map((seg, idx) =>
        seg.type === 'code' ? (
          <CodeBlock key={`code-${idx}`} language={seg.lang ?? ''} code={seg.value} />
        ) : seg.type === 'math' ? (
          <MathRenderer key={`math-${idx}`} latex={seg.value} display />
        ) : (
          <Fragment key={`text-${idx}`}>
            {renderMarkdownBlocks(seg.value, `seg-${idx}`)}
          </Fragment>
        ),
      )}
    </div>
  );
}
