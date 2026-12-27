import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 border-b border-[#222222] pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7C3AED]">
            {eyebrow}
          </div>
        )}
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F4F5] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeader({
  title,
  meta,
  actions,
}: {
  title: string;
  meta?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
          {title}
        </h2>
        {meta && <p className="mt-0.5 text-xs text-[#71717A]">{meta}</p>}
      </div>
      {actions}
    </div>
  );
}

export function SurfaceCard({
  children,
  className = '',
  elevated = false,
}: {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
}) {
  return (
    <div className={`${elevated ? 'stack' : 'card'} ${className}`}>
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`button text-xs ${className}`} {...props}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-none border border-[#262626] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#E4E4E7] transition hover:border-[#3A3A3A] hover:bg-[#1B1B1B] disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusBadge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose';
  children: ReactNode;
}) {
  const styles: Record<string, string> = {
    neutral: 'border-[#262626] bg-[#161616] text-[#A1A1AA]',
    indigo: 'border-[#7C3AED]/40 bg-[#7C3AED]/12 text-[#A78BFA]',
    emerald: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400',
    amber: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    rose: 'border-rose-500/35 bg-rose-500/10 text-rose-400',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-none border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs text-[#A1A1AA]">
          <span>{label}</span>
          <span className="font-mono font-semibold text-[#F4F4F5]">{clamped}%</span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-none bg-[#222222]">
        <div
          className="h-full bg-[#7C3AED] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="card flex items-center gap-3 p-6 font-mono text-xs text-[#A1A1AA]">
        <span className="h-4 w-4 animate-spin rounded-none border-2 border-[#262626] border-t-[#7C3AED]" />
        <span>{message}</span>
      </div>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-none border border-rose-500/40 bg-rose-950/30 p-5 text-xs font-medium text-rose-300">
        {message}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-none border border-dashed border-[#262626] bg-[#0D0D0D] p-8 text-center">
      <p className="text-sm font-semibold text-[#E4E4E7]">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#71717A]">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
