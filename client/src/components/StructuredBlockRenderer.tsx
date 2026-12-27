import type { ExecutionTrace } from '../api/playgroundClient';
import type { ContentBlock } from '../types/lessonContent';
import { DryRunVisualizer } from './DryRunVisualizer';
import { CodeBlock, MarkdownRenderer, renderInlineMarkdown } from './MarkdownRenderer';
import { MathRenderer } from './MathRenderer';
import { MermaidDiagram } from './MermaidDiagram';

interface StructuredBlockRendererProps {
  blocks: ContentBlock[];
  dryRunTrace?: ExecutionTrace | null;
}

const CALLOUT_STYLES: Record<'info' | 'tip' | 'warning' | 'mistake', string> = {
  info: 'border-[#7C3AED]/35 bg-[#130E1D] text-[#E4E4E7]',
  tip: 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200',
  warning: 'border-amber-500/35 bg-amber-950/20 text-amber-200',
  mistake: 'border-rose-500/35 bg-rose-950/20 text-rose-200',
};

export function StructuredBlockRenderer({ blocks, dryRunTrace }: StructuredBlockRendererProps) {
  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'paragraph':
            return <MarkdownRenderer key={idx} content={block.text} />;

          case 'heading': {
            const content = renderInlineMarkdown(block.text);
            if (block.level === 2) {
              return (
                <h2 key={idx} className="mt-3 text-base font-bold text-[#A78BFA]">
                  {content}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={idx} className="mt-2.5 text-sm font-bold text-white">
                  {content}
                </h3>
              );
            }
            return (
              <h4 key={idx} className="mt-2 font-mono text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                {content}
              </h4>
            );
          }

          case 'bullet_list':
            return (
              <ul key={idx} className="list-disc space-y-1.5 pl-5 text-sm text-[#D4D4D8]">
                {block.items.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ul>
            );

          case 'numbered_list':
            return (
              <ol key={idx} className="list-decimal space-y-1.5 pl-5 text-sm text-[#D4D4D8]">
                {block.items.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ol>
            );

          case 'code':
            return (
              <CodeBlock
                key={idx}
                language={block.language}
                code={block.code}
                caption={block.caption}
              />
            );

          case 'callout':
            return (
              <div
                key={idx}
                className={`rounded-none border p-4 text-xs leading-relaxed ${CALLOUT_STYLES[block.variant]}`}
              >
                <div className="font-bold">{block.title}</div>
                <div className="mt-1.5">
                  <MarkdownRenderer content={block.text} />
                </div>
              </div>
            );

          case 'table':
            return (
              <div
                key={idx}
                className="overflow-x-auto rounded-none border border-[#E0E0E0] bg-white shadow-[var(--elevation-1)]"
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#F5F5F5] text-gray-900">
                    <tr>
                      {block.headers.map((h, hIdx) => (
                        <th key={hIdx} className="border-b border-[#E0E0E0] px-3.5 py-2.5 font-bold">
                          {renderInlineMarkdown(h)}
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

          case 'math':
            return <MathRenderer key={idx} latex={block.latex} display={block.display ?? true} />;

          case 'diagram':
            return <MermaidDiagram key={idx} chart={block.source} title={block.title} />;

          case 'visualization':
            return dryRunTrace ? (
              <DryRunVisualizer
                key={idx}
                trace={dryRunTrace}
                visualizationType={block.visualizationType}
              />
            ) : (
              <div
                key={idx}
                className="rounded-none border border-[#E0E0E0] bg-[#F5F5F5] p-4 text-xs text-gray-700"
              >
                Interactive visualization ({block.visualizationType}: {block.algorithm}) is
                available in the Interactive Playground.
              </div>
            );

          case 'complexity_table':
            return (
              <div key={idx} className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {block.entries.map((entry) => (
                  <div
                    key={entry.metric}
                    className="rounded-none border border-[#222222] bg-[#0D0D0D] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#A1A1AA]">{entry.metric}</span>
                      <span className="font-mono font-bold text-[#A78BFA]">{entry.notation}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#D4D4D8]">
                      {entry.reasoning}
                    </p>
                  </div>
                ))}
              </div>
            );

          case 'practice_problem':
            return (
              <div
                key={idx}
                className="rounded-none border border-[#222222] bg-[#0D0D0D] p-4 text-xs"
              >
                <a
                  href={block.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-bold text-white underline decoration-[#333333] hover:text-[#A78BFA]"
                >
                  #{block.recommendedOrder} {block.title} ({block.difficulty}) ↗
                </a>
                <p className="mt-1 text-[#A1A1AA]">Concept: {block.relatedConcept}</p>
              </div>
            );
        }
      })}
    </div>
  );
}
