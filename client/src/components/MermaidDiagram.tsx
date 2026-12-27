import mermaid from 'mermaid';
import { useEffect, useId, useState } from 'react';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'strict',
  flowchart: { curve: 'basis' },
});

export function MermaidDiagram({ chart }: { chart: string }) {
  const uid = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRenderError(null);

    mermaid
      .render(`mermaid_${uid}`, chart)
      .then((res) => {
        if (!cancelled) setSvg(res.svg);
      })
      .catch((err) => {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to render flowchart.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, uid]);

  if (renderError) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
        {renderError}
      </div>
    );
  }

  return (
    <div
      className="flex justify-center overflow-x-auto rounded-xl border border-white/10 bg-[#050811] p-4"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
