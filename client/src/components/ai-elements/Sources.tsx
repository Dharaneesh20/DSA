import { useState } from 'react';
import type { TutorSourceRef } from '../../api/tutorClient';

function SourceFavicon({ faviconUrl, domain }: { faviconUrl?: string | null; domain: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (domain[0] || 'S').toUpperCase();

  if (faviconUrl && !imgFailed) {
    return (
      <img
        src={faviconUrl}
        alt=""
        width={16}
        height={16}
        onError={() => setImgFailed(true)}
        className="h-4 w-4 shrink-0 rounded-sm object-contain"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-[#EEF2FF] text-[10px] font-bold text-[#4338CA]"
    >
      {initial}
    </span>
  );
}

export function SourceCard({ source, index }: { source: TutorSourceRef; index: number }) {
  const domain =
    source.domain ??
    (() => {
      try {
        return new URL(source.url).hostname.replace(/^www\./, '');
      } catch {
        return 'source';
      }
    })();

  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className="flex flex-col justify-between gap-2 rounded-xl border border-[#E0E0E0] bg-white p-3 text-left transition hover:border-[#6366F1] hover:shadow-[var(--elevation-2)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <SourceFavicon faviconUrl={source.faviconUrl} domain={domain} />
          <span className="truncate font-mono text-[11px] font-semibold text-gray-600">
            {domain}
          </span>
        </div>
        <span className="shrink-0 rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4338CA]">
          [{index + 1}]
        </span>
      </div>

      <div className="line-clamp-1 text-xs font-bold text-gray-900">{source.title}</div>

      {source.snippet && (
        <p className="line-clamp-2 text-[11px] leading-relaxed text-gray-600">{source.snippet}</p>
      )}

      <div className="flex items-center justify-between text-[10px] font-semibold text-[#4338CA]">
        <span>{source.fetched ? 'Fetched webpage' : 'Search result'}</span>
        <span>Open source ↗</span>
      </div>
    </a>
  );
}

export function Sources({ sources }: { sources: TutorSourceRef[] }) {
  const [open, setOpen] = useState(true);
  if (sources.length === 0) return null;

  return (
    <div className="mt-3 rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 shadow-[var(--elevation-1)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#1D4ED8]"
      >
        <span>
          {open ? '▾' : '▸'} Sources ({sources.length})
        </span>
        <span className="text-[11px] font-medium text-gray-500">
          {open ? 'Hide' : 'Show'}
        </span>
      </button>

      {open && (
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 border-t border-[#E0E0E0] pt-2.5 sm:grid-cols-2">
          {sources.map((src, idx) => (
            <SourceCard key={`${src.url}-${idx}`} source={src} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
