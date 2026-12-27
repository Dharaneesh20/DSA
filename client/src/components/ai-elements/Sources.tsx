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
        className="h-4 w-4 shrink-0 rounded-none object-contain"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-none bg-[#7C3AED]/15 font-mono text-[10px] font-bold text-[#A78BFA]"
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
      className="flex flex-col justify-between gap-2 rounded-none border border-[#242424] bg-[#121212] p-3 text-left transition hover:border-[#7C3AED]/60"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <SourceFavicon faviconUrl={source.faviconUrl} domain={domain} />
          <span className="truncate font-mono text-[11px] font-semibold text-[#A1A1AA]">
            {domain}
          </span>
        </div>
        <span className="shrink-0 rounded-none bg-[#7C3AED]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#A78BFA]">
          [{index + 1}]
        </span>
      </div>

      <div className="line-clamp-1 text-xs font-semibold text-white">{source.title}</div>

      {source.snippet && (
        <p className="line-clamp-2 text-[11px] leading-relaxed text-[#71717A]">{source.snippet}</p>
      )}

      <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-[#A78BFA]">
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
    <div className="mt-3 rounded-none border border-[#242424] bg-[#0D0D0D] px-3.5 py-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E4E4E7]"
      >
        <span>
          {open ? '▾' : '▸'} Sources ({sources.length})
        </span>
        <span className="text-[10px] font-medium text-[#71717A]">
          {open ? 'Hide' : 'Show'}
        </span>
      </button>

      {open && (
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 border-t border-[#1F1F1F] pt-2.5 sm:grid-cols-2">
          {sources.map((src, idx) => (
            <SourceCard key={`${src.url}-${idx}`} source={src} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
