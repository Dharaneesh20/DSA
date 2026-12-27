import mermaid from 'mermaid';
import { useEffect, useId, useState } from 'react';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'strict',
  flowchart: { curve: 'basis', useMaxWidth: true },
});

export function MermaidDiagram({ chart, title }: { chart: string; title?: string }) {
  const uid = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState<string>('');
  const [rendering, setRendering] = useState<boolean>(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRenderError(null);
    setRendering(true);

    mermaid
      .render(`mermaid_${uid}`, chart)
      .then((res) => {
        if (!cancelled) {
          setSvg(res.svg);
          setRendering(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRenderError(err instanceof Error ? err.message : 'Unable to render flowchart.');
          setRendering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, uid]);

  if (renderError) {
    return (
      <div className="rounded-none border border-rose-500/40 bg-rose-950/30 p-4 text-xs font-medium text-rose-300">
        Mermaid diagram failed to render: {renderError}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-none border border-[#222222] bg-[#0D0D0D] p-4">
      {title && (
        <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
          {title}
        </div>
      )}
      {rendering && !svg ? (
        <div className="py-6 text-center font-mono text-xs text-[#71717A]">
          Rendering diagram...
        </div>
      ) : (
        <div className="flex justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
      )}
    </div>
  );
}
