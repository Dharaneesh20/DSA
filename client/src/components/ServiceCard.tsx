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
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    label: 'Connected',
  },
  degraded: {
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
    label: 'Degraded',
  },
  disconnected: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    label: 'Disconnected',
  },
  unreachable: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    label: 'Unreachable',
  },
  error: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    label: 'Error',
  },
  offline: {
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
    label: 'Offline',
  },
  loading: {
    badge: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
    dot: 'bg-slate-400 animate-pulse',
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
    <section className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{title}</h2>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${style.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {style.label}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-300">{children}</div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3">
        <div className="text-xs text-slate-500">
          {typeof latencyMs === 'number' && <span>{latencyMs} ms</span>}
          {typeof latencyMs === 'number' && checkedAt && <span> · </span>}
          {checkedAt && <span>{new Date(checkedAt).toLocaleTimeString()}</span>}
        </div>
        <button
          type="button"
          onClick={onTest}
          disabled={testing}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>
    </section>
  );
}
