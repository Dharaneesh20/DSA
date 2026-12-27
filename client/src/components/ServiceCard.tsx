import type { ReactNode } from 'react';
import type { ConnectionState } from '../types/health';

interface ServiceCardProps {
  title: string;
  subtitle: string;
  status: ConnectionState | 'loading' | 'offline';
  latencyMs?: number | null;
  checkedAt?: string | null;
  testing: boolean;
  onTest: () => void;
  children: ReactNode;
}

const STATUS_STYLES: Record<string, { badge: string; dot: string; label: string }> = {
  connected: {
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/35',
    dot: 'bg-emerald-400',
    label: 'Connected',
  },
  degraded: {
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/35',
    dot: 'bg-amber-400',
    label: 'Degraded',
  },
  disconnected: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/35',
    dot: 'bg-rose-400',
    label: 'Disconnected',
  },
  unreachable: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/35',
    dot: 'bg-rose-400',
    label: 'Unreachable',
  },
  error: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/35',
    dot: 'bg-rose-400',
    label: 'Error',
  },
  offline: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/35',
    dot: 'bg-rose-400',
    label: 'Offline',
  },
  loading: {
    badge: 'bg-[#161616] text-[#A1A1AA] border-[#262626]',
    dot: 'bg-[#71717A] animate-pulse',
    label: 'Checking...',
  },
};

export function ServiceCard({
  title,
  subtitle,
  status,
  latencyMs,
  checkedAt,
  testing,
  onTest,
  children,
}: ServiceCardProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.error;

  return (
    <section className="card flex flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">{title}</h2>
            <p className="font-mono text-[11px] text-[#71717A]">{subtitle}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-none border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${style.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-none ${style.dot}`} />
            {style.label}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-xs text-[#A1A1AA]">{children}</div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#222222] pt-3">
        <div className="font-mono text-[11px] text-[#71717A]">
          {typeof latencyMs === 'number' && <span>{latencyMs} ms</span>}
          {typeof latencyMs === 'number' && checkedAt && <span> · </span>}
          {checkedAt && <span>{new Date(checkedAt).toLocaleTimeString()}</span>}
        </div>
        <button
          type="button"
          onClick={onTest}
          disabled={testing}
          className="rounded-none border border-[#2A2A2A] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#E4E4E7] transition hover:border-[#7C3AED]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>
    </section>
  );
}
