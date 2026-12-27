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
    <div className="mb-3 rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 shadow-[var(--elevation-1)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-gray-800"
      >
        <span>
          {open ? '▾' : '▸'} Research Activity ({toolEvents.length}{' '}
          {toolEvents.length === 1 ? 'operation' : 'operations'})
        </span>
        <span className="text-[11px] font-medium text-gray-500">
          {open ? 'Hide' : 'Show'}
        </span>
      </button>

      {open && (
        <ul className="mt-2 space-y-1.5 border-t border-[#E0E0E0] pt-2">
          {toolEvents.map((ev) => (
            <li
              key={ev.toolCallId}
              className="flex items-center justify-between gap-3 rounded-lg bg-[#F5F5F5] px-2.5 py-1.5 text-xs"
            >
              <span className="truncate text-gray-800">
                <span className="font-mono text-[11px] font-semibold text-[#4338CA]">
                  {ev.toolName}
                </span>
                {ev.detail ? ` — ${ev.detail}` : ''}
              </span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  ev.status === 'success'
                    ? 'bg-emerald-50 text-emerald-700'
                    : ev.status === 'error'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-[#EEF2FF] text-[#4338CA]'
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
