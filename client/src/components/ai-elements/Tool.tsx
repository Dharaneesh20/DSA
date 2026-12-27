import { useState } from 'react';
import type { TutorToolEvent } from '../../api/tutorClient';

interface ToolPanelProps {
  toolEvents: TutorToolEvent[];
  defaultOpen?: boolean;
}

export function ToolPanel({ toolEvents, defaultOpen = true }: ToolPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  if (toolEvents.length === 0) return null;

  return (
    <div className="mb-3 rounded-none border border-[#262626] bg-[#0D0D0D] px-3.5 py-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E4E4E7]"
      >
        <span>
          {open ? '▾' : '▸'} Research Activity ({toolEvents.length})
        </span>
        <span className="text-[10px] font-medium text-[#71717A]">
          {open ? 'Hide' : 'Show'}
        </span>
      </button>

      {open && (
        <ul className="mt-2 space-y-1.5 border-t border-[#1F1F1F] pt-2">
          {toolEvents.map((ev) => (
            <li
              key={ev.toolCallId}
              className="flex items-center justify-between gap-3 rounded-none border border-[#1E1E1E] bg-[#141414] px-2.5 py-1.5 text-xs"
            >
              <span className="truncate text-[#D4D4D8]">
                <span className="font-mono text-[11px] font-semibold text-[#A78BFA]">
                  {ev.toolName}
                </span>
                {ev.detail ? ` — ${ev.detail}` : ''}
              </span>
              <span
                className={`shrink-0 rounded-none px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  ev.status === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : ev.status === 'error'
                      ? 'bg-rose-500/10 text-rose-400'
                      : 'bg-[#7C3AED]/15 text-[#A78BFA]'
                }`}
              >
                {ev.status === 'running'
                  ? 'Running'
                  : ev.status === 'success'
                    ? 'Completed'
                    : 'Failed'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
