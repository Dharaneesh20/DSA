import mermaid from 'mermaid';
import { useEffect, useId, useState } from 'react';

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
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
      <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800">
        Mermaid diagram failed to render: {renderError}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#E0E0E0] bg-white p-4 shadow-[var(--elevation-1)]">
      {title && (
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-600">
          {title}
        </div>
      )}
      {rendering && !svg ? (
        <div className="py-6 text-center text-xs text-gray-500">Rendering diagram...</div>
      ) : (
        <div className="flex justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
      )}
    </div>
  );
}
