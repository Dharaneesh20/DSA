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
        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
          Completed
        </span>
      );
    case 'active':
      return (
        <span className="rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#4338CA]">
          In progress
        </span>
      );
    case 'failed':
      return (
        <span className="rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
          Failed
        </span>
      );
    default:
      return (
        <span className="rounded-md border border-[#E0E0E0] bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
          Pending
        </span>
      );
  }
}

export function ChainOfThought({ stages }: { stages: TutorReasoningStage[] }) {
  if (stages.length === 0) return null;

  return (
    <ol className="mt-2.5 space-y-1.5 border-l-2 border-[#C7D2FE] pl-3">
      {stages.map((stage) => (
        <li key={stage.id} className="flex items-center justify-between gap-3 text-xs">
          <span
            className={
              stage.status === 'active'
                ? 'font-semibold text-gray-900'
                : stage.status === 'completed'
                  ? 'text-gray-700'
                  : 'text-gray-500'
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
    <div className="mb-3 rounded-xl border border-[#C7D2FE] bg-white px-3.5 py-2.5 shadow-[var(--elevation-1)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#3730A3]"
      >
        <span className="flex items-center gap-2">
          <span>{open ? '▾' : '▸'}</span>
          {isStreaming ? (
            <Loader label={`Thinking (${completedCount}/${totalCount} stages)`} />
          ) : (
            <span>Thinking Summary ({completedCount}/{totalCount} stages)</span>
          )}
        </span>
        <span className="text-[11px] font-medium text-gray-500">
          {open ? 'Collapse' : 'Expand'}
        </span>
      </button>

      {open && (
        <div className="mt-2 border-t border-[#E0E0E0] pt-2">
          {reasoning.summary && (
            <p className="text-xs leading-relaxed text-gray-700">{reasoning.summary}</p>
          )}
          <ChainOfThought stages={reasoning.stages} />
        </div>
      )}
    </div>
  );
}
