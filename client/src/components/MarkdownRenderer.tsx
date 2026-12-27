import { Fragment, useState, type ReactNode } from 'react';
import { parseMarkdownAst, type ParsedMarkdownBlock } from '../utils/markdownParser';
import { MathRenderer } from './MathRenderer';
import { MermaidDiagram } from './MermaidDiagram';

interface MarkdownRendererProps {
  content: string;
}

const CODE_TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:int|long|short|char|float|double|boolean|bool|void|const|let|var|def|class|struct|public|private|protected|static|return|if|else|elif|while|for|foreach|in|break|continue|new|null|nullptr|None|True|False|true|false|include|import|using|namespace|std|size_t|string|String)\b|\b\d+(?:\.\d+)?\b)/g;

function highlightCodeLine(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  CODE_TOKEN_REGEX.lastIndex = 0;
  while ((match = CODE_TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(line.slice(lastIdx, match.index));
    }
    const token = match[0];
    const key = `tok-${keyIdx++}`;
    if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('#')) {
      parts.push(
        <span key={key} className="text-slate-400 italic">
          {token}
        </span>,
      );
    } else if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(
        <span key={key} className="text-emerald-300">
          {token}
        </span>,
      );
    } else if (/^\d/.test(token)) {
      parts.push(
        <span key={key} className="text-amber-300">
          {token}
        </span>,
      );
    } else {
      parts.push(
        <span key={key} className="font-semibold text-indigo-300">
          {token}
        </span>,
      );
    }
    lastIdx = CODE_TOKEN_REGEX.lastIndex;
  }

  if (lastIdx < line.length) {
    parts.push(line.slice(lastIdx));
  }
  return parts.length > 0 ? parts : [''];
}

export function CodeBlock({
  language,
  code,
  caption,
}: {
  language: string;
  code: string;
  caption?: string;
}) {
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

  const lines = code.split('\n');

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#1E293B] bg-[#0F172A] shadow-[var(--elevation-2)]">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#1E293B] px-3.5 py-2 text-[11px] text-slate-300">
        <span className="font-mono font-semibold text-indigo-200">
          {caption ? `${caption} (${language})` : language || 'code'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Copy code block"
          className="rounded border border-slate-600 px-2 py-0.5 text-[11px] font-medium text-slate-200 transition hover:bg-slate-700"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
        <code>
          {lines.map((line, idx) => (
            <div key={idx} className="whitespace-pre">
              {highlightCodeLine(line)}
            </div>
          ))}
        </code>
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

export function renderInlineMarkdown(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex =
    /(`[^`\n]+`|\\\([^)\n]+\\\)|\$\$[^$\n]+\$\$|\$(?!\s)([^$\n]*?\S)\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|~~[^~\n]+~~|\[[^\]\n]+\]\([^)\s]+\))/g;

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
          className="rounded border border-[#E0E0E0] bg-[#F5F5F5] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#3730A3]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('$$') && token.endsWith('$$')) {
      nodes.push(<MathRenderer key={key} latex={token.slice(2, -2)} display />);
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      nodes.push(<MathRenderer key={key} latex={token.slice(2, -2)} display={false} />);
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(<MathRenderer key={key} latex={token.slice(1, -1)} display={false} />);
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-gray-900">
          {renderInlineMarkdown(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-gray-800">
          {renderInlineMarkdown(token.slice(1, -1))}
        </em>,
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      nodes.push(
        <del key={key} className="text-gray-500 line-through">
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
            className="font-medium text-[#4338CA] underline decoration-[#C7D2FE] underline-offset-2 hover:text-[#3730A3]"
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

function renderBlock(block: ParsedMarkdownBlock, idx: number): ReactNode {
  switch (block.type) {
    case 'hr':
      return <hr key={idx} className="my-4 border-[#E0E0E0]" />;
    case 'heading': {
      const content = renderInlineMarkdown(block.text);
      if (block.level === 1) {
        return (
          <h1 key={idx} className="mt-4 mb-2 text-lg font-bold text-gray-900">
            {content}
          </h1>
        );
      }
      if (block.level === 2) {
        return (
          <h2 key={idx} className="mt-4 mb-2 text-base font-bold text-[#4338CA]">
            {content}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3 key={idx} className="mt-3 mb-1.5 text-sm font-bold text-gray-900">
            {content}
          </h3>
        );
      }
      return (
        <h4 key={idx} className="mt-2.5 mb-1 text-xs font-bold uppercase tracking-wider text-gray-700">
          {content}
        </h4>
      );
    }
    case 'paragraph':
      return (
        <p key={idx} className="my-2 text-sm leading-relaxed text-gray-800">
          {block.lines.map((pl, pIdx) => (
            <Fragment key={pIdx}>
              {pIdx > 0 && <br />}
              {renderInlineMarkdown(pl)}
            </Fragment>
          ))}
        </p>
      );
    case 'bullet_list':
      return (
        <ul key={idx} className="my-2 list-disc space-y-1.5 pl-5 text-sm text-gray-800">
          {block.items.map((item, iIdx) => (
            <li key={iIdx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
    case 'numbered_list':
      return (
        <ol key={idx} className="my-2 list-decimal space-y-1.5 pl-5 text-sm text-gray-800">
          {block.items.map((item, iIdx) => (
            <li key={iIdx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ol>
      );
    case 'blockquote':
      return (
        <blockquote
          key={idx}
          className="my-3 rounded-r-xl border-l-4 border-[#6366F1] bg-[#EEF2FF] px-4 py-2.5 text-sm text-gray-800"
        >
          {block.lines.map((ql, qIdx) => (
            <p key={qIdx} className="leading-relaxed">
              {renderInlineMarkdown(ql)}
            </p>
          ))}
        </blockquote>
      );
    case 'code':
      return <CodeBlock key={idx} language={block.language} code={block.code} />;
    case 'mermaid':
      return (
        <div key={idx} className="my-3">
          <MermaidDiagram chart={block.source} />
        </div>
      );
    case 'math':
      return <MathRenderer key={idx} latex={block.latex} display />;
    case 'table':
      return (
        <div
          key={idx}
          className="my-3 overflow-x-auto rounded-xl border border-[#E0E0E0] bg-white shadow-[var(--elevation-1)]"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#F5F5F5] text-gray-900">
              <tr>
                {block.headers.map((cell, cIdx) => (
                  <th key={cIdx} className="border-b border-[#E0E0E0] px-3.5 py-2.5 font-bold">
                    {renderInlineMarkdown(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E0E0] text-gray-800">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#FAFAFA]">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'details':
      return (
        <details
          key={idx}
          className="my-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-sm text-gray-900"
        >
          <summary className="cursor-pointer font-semibold text-[#3730A3]">{block.summary}</summary>
          <div className="mt-2 border-t border-[#C7D2FE] pt-2 text-xs leading-relaxed text-gray-800">
            {renderInlineMarkdown(block.body)}
          </div>
        </details>
      );
  }
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = parseMarkdownAst(content);
  return <div className="space-y-1 text-sm text-gray-800">{blocks.map(renderBlock)}</div>;
}
