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
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-600',
    label: 'Connected',
  },
  degraded: {
    badge: 'bg-amber-50 text-amber-800 border-amber-300',
    dot: 'bg-amber-600',
    label: 'Degraded',
  },
  disconnected: {
    badge: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-600',
    label: 'Disconnected',
  },
  unreachable: {
    badge: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-600',
    label: 'Unreachable',
  },
  error: {
    badge: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-600',
    label: 'Error',
  },
  offline: {
    badge: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-600',
    label: 'Offline',
  },
  loading: {
    badge: 'bg-gray-100 text-gray-700 border-[#E0E0E0]',
    dot: 'bg-gray-500 animate-pulse',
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
            <h2 className="text-base font-bold text-gray-900">{title}</h2>
            <p className="text-xs text-gray-600">{subtitle}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {style.label}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-sm text-gray-700">{children}</div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#E0E0E0] pt-3">
        <div className="text-xs text-gray-500">
          {typeof latencyMs === 'number' && <span>{latencyMs} ms</span>}
          {typeof latencyMs === 'number' && checkedAt && <span> · </span>}
          {checkedAt && <span>{new Date(checkedAt).toLocaleTimeString()}</span>}
        </div>
        <button
          type="button"
          onClick={onTest}
          disabled={testing}
          className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>
    </section>
  );
}
