import { useEffect, useState } from 'react';
import type { TutorReasoning, TutorReasoningStage } from '../../api/tutorClient';
import { Loader } from './Loader';

interface ReasoningProps {
  reasoning: TutorReasoning;
  isStreaming?: boolean;
  defaultOpen?: boolean;
}

function StageStatusBadge({ status }: { status: TutorReasoningStage['status'] }) {
  switch (status) {
    case 'completed':
      return (
        <span className="rounded-none border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-400">
          Completed
        </span>
      );
    case 'active':
      return (
        <span className="rounded-none border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#A78BFA]">
          In progress
        </span>
      );
    case 'failed':
      return (
        <span className="rounded-none border border-rose-500/40 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-rose-400">
          Failed
        </span>
      );
    default:
      return (
        <span className="rounded-none border border-[#262626] bg-[#141414] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#71717A]">
          Pending
        </span>
      );
  }
}

export function ChainOfThought({ stages }: { stages: TutorReasoningStage[] }) {
  if (stages.length === 0) return null;

  return (
    <ol className="mt-2.5 space-y-1.5 border-l border-[#7C3AED]/40 pl-3">
      {stages.map((stage) => (
        <li key={stage.id} className="flex items-center justify-between gap-3 text-xs">
          <span
            className={
              stage.status === 'active'
                ? 'font-semibold text-white'
                : stage.status === 'completed'
                  ? 'text-[#D4D4D8]'
                  : 'text-[#71717A]'
            }
          >
            {stage.title}
          </span>
          <StageStatusBadge status={stage.status} />
        </li>
      ))}
    </ol>
  );
}

export function Reasoning({ reasoning, isStreaming = false, defaultOpen }: ReasoningProps) {
  const [open, setOpen] = useState<boolean>(defaultOpen ?? isStreaming);

  useEffect(() => {
    if (isStreaming) setOpen(true);
  }, [isStreaming]);

  const completedCount = reasoning.stages.filter((s) => s.status === 'completed').length;
  const totalCount = reasoning.stages.length;

  return (
    <div className="mb-3 rounded-none border border-[#262626] bg-[#0D0D0D] px-3.5 py-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#A78BFA]"
      >
        <span className="flex items-center gap-2">
          <span>{open ? '▾' : '▸'}</span>
          {isStreaming ? (
            <Loader label={`Thinking (${completedCount}/${totalCount} stages)`} />
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-wider">
              Thinking Summary ({completedCount}/{totalCount})
            </span>
          )}
        </span>
        <span className="font-mono text-[10px] font-medium uppercase text-[#71717A]">
          {open ? 'Collapse' : 'Expand'}
        </span>
      </button>

      {open && (
        <div className="mt-2 border-t border-[#1F1F1F] pt-2">
          {reasoning.summary && (
            <p className="text-xs leading-relaxed text-[#A1A1AA]">{reasoning.summary}</p>
          )}
          <ChainOfThought stages={reasoning.stages} />
        </div>
      )}
    </div>
  );
}
