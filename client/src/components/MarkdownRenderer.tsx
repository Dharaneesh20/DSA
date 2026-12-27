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
    <div className="my-3 overflow-hidden rounded-none border border-[#222222] bg-[#090909]">
      <div className="flex items-center justify-between border-b border-[#1E1E1E] bg-[#121212] px-3.5 py-1.5 text-[11px] text-[#A1A1AA]">
        <span className="font-mono font-semibold text-[#A78BFA]">
          {caption ? `${caption} (${language})` : language || 'code'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Copy code block"
          className="rounded-none border border-[#2A2A2A] px-2 py-0.5 font-mono text-[10px] font-medium text-[#D4D4D8] transition hover:border-[#7C3AED]/50 hover:text-white"
        >
          {copied ? 'COPIED' : 'COPY'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#E4E4E7]">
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
          className="rounded-none border border-[#262626] bg-[#161616] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#A78BFA]"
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
        <strong key={key} className="font-semibold text-white">
          {renderInlineMarkdown(token.slice(2, -2))}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-[#D4D4D8]">
          {renderInlineMarkdown(token.slice(1, -1))}
        </em>,
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      nodes.push(
        <del key={key} className="text-[#71717A] line-through">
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
            className="font-medium text-[#A78BFA] underline decoration-[#7C3AED]/40 underline-offset-2 hover:text-[#7C3AED]"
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
      return <hr key={idx} className="my-4 border-[#222222]" />;
    case 'heading': {
      const content = renderInlineMarkdown(block.text);
      if (block.level === 1) {
        return (
          <h1 key={idx} className="mt-4 mb-2 text-lg font-bold text-[#F4F4F5]">
            {content}
          </h1>
        );
      }
      if (block.level === 2) {
        return (
          <h2 key={idx} className="mt-4 mb-2 text-base font-bold text-[#A78BFA]">
            {content}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3 key={idx} className="mt-3 mb-1.5 text-sm font-bold text-[#F4F4F5]">
            {content}
          </h3>
        );
      }
      return (
        <h4 key={idx} className="mt-2.5 mb-1 font-mono text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
          {content}
        </h4>
      );
    }
    case 'paragraph':
      return (
        <p key={idx} className="my-2 text-sm leading-relaxed text-[#D4D4D8]">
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
        <ul key={idx} className="my-2 list-disc space-y-1.5 pl-5 text-sm text-[#D4D4D8]">
          {block.items.map((item, iIdx) => (
            <li key={iIdx} className="leading-relaxed">
              {renderInlineMarkdown(item)}
            </li>
          ))}
        </ul>
      );
    case 'numbered_list':
      return (
        <ol key={idx} className="my-2 list-decimal space-y-1.5 pl-5 text-sm text-[#D4D4D8]">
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
          className="my-3 border-l-2 border-[#7C3AED] bg-[#161616] px-4 py-2.5 text-sm text-[#D4D4D8]"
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
          className="my-3 overflow-x-auto rounded-none border border-[#222222] bg-[#0D0D0D]"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#151515] text-[#F4F4F5]">
              <tr>
                {block.headers.map((cell, cIdx) => (
                  <th key={cIdx} className="border-b border-[#222222] px-3.5 py-2.5 font-mono font-semibold">
                    {renderInlineMarkdown(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1E1E] text-[#D4D4D8]">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#141414]">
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
          className="my-3 rounded-none border border-[#7C3AED]/30 bg-[#151515] px-4 py-3 text-sm text-[#F4F4F5]"
        >
          <summary className="cursor-pointer font-semibold text-[#A78BFA]">{block.summary}</summary>
          <div className="mt-2 border-t border-[#222222] pt-2 text-xs leading-relaxed text-[#D4D4D8]">
            {renderInlineMarkdown(block.body)}
          </div>
        </details>
      );
  }
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = parseMarkdownAst(content);
  return <div className="space-y-1 text-sm text-[#D4D4D8]">{blocks.map(renderBlock)}</div>;
}
