import { useEffect, useState } from 'react';
import type { ExecutionTrace } from '../api/playgroundClient';
import { MermaidDiagram } from './MermaidDiagram';

interface DryRunVisualizerProps {
  trace: ExecutionTrace;
  aiSummary?: string | null;
  onStepChange?: (line: number | null) => void;
}

const SPEED_MS: Record<string, number> = {
  '0.5x': 1600,
  '1x': 950,
  '1.5x': 600,
  '2x': 350,
};

export function DryRunVisualizer({
  trace,
  aiSummary,
  onStepChange,
}: DryRunVisualizerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<keyof typeof SPEED_MS>('1x');
  const [viewMode, setViewMode] = useState<'state' | 'flowchart'>('state');

  const steps = trace.steps;
  const currentStep = steps[stepIdx] ?? steps[0];
  const prevStep = stepIdx > 0 ? steps[stepIdx - 1] : null;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [trace]);

  useEffect(() => {
    onStepChange?.(currentStep?.line ?? null);
  }, [currentStep?.line, onStepChange]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SPEED_MS[speed]);

    return () => clearInterval(timer);
  }, [playing, speed, steps.length]);

  if (!currentStep) return null;

  return (
    <div className="glass-surface-elevated space-y-5 rounded-2xl p-6">
      {/* Header & View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Interactive Dry Run · {trace.title}
          </span>
          <p className="mt-0.5 font-mono text-xs text-slate-300">
            Input: {trace.inputSummary} · Final Result: {trace.finalResult}
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1">
          <button
            type="button"
            onClick={() => setViewMode('state')}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
              viewMode === 'state'
                ? 'bg-indigo-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            State Visualizer
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flowchart')}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
              viewMode === 'flowchart'
                ? 'bg-indigo-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Mermaid Flowchart
          </button>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40"
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="rounded-lg bg-indigo-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-400"
          >
            {playing ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            disabled={stepIdx >= steps.length - 1}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40"
          >
            Next →
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
          >
            Reset
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono text-slate-300">
            Step {stepIdx + 1}/{steps.length} · Iter {currentStep.iteration} · Line{' '}
            {currentStep.line}
          </span>

          <select
            aria-label="Execution speed"
            value={speed}
            onChange={(e) => setSpeed(e.target.value as keyof typeof SPEED_MS)}
            className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-200"
          >
            {Object.keys(SPEED_MS).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'flowchart' ? (
        <MermaidDiagram chart={trace.mermaidFlowchart} />
      ) : (
        <div className="space-y-4">
          {/* Array State Visualization */}
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-400">Array State</span>
              <span className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-[11px] text-amber-200">
                Condition: {currentStep.loopCondition}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {currentStep.arrayState.map((val, idx) => {
                const isActive = currentStep.currentIndex === idx;
                const isChanged = currentStep.changedIndices.includes(idx);
                const pointerNames = Object.entries(currentStep.pointers)
                  .filter(([, pIdx]) => pIdx === idx)
                  .map(([name]) => name);

                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-12 min-w-[3rem] items-center justify-center rounded-xl border px-3 font-mono text-sm font-semibold transition-all ${
                        isActive
                          ? 'border-indigo-400 bg-indigo-500/30 text-white shadow-md shadow-indigo-500/20'
                          : isChanged
                            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                            : 'border-white/10 bg-slate-900 text-slate-200'
                      }`}
                    >
                      {val}
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">[{idx}]</span>
                    {pointerNames.length > 0 && (
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                        {pointerNames.join(',')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Explanation */}
          <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-100">
            {currentStep.explanation}
          </div>

          {/* Variable Inspector & Output */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Variable Inspector
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {Object.entries(currentStep.variables).map(([name, value]) => {
                  const changed =
                    prevStep && prevStep.variables[name] !== value;
                  return (
                    <div
                      key={name}
                      className={`rounded-lg border px-3 py-2 font-mono ${
                        changed
                          ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
                          : 'border-white/10 bg-slate-900/70 text-slate-200'
                      }`}
                    >
                      <dt className="text-[10px] text-slate-400">{name}</dt>
                      <dd className="mt-0.5 text-xs font-semibold">
                        {value === null ? 'null' : String(value)}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Output Generated
              </h3>
              <div className="mt-3 max-h-40 space-y-1 overflow-y-auto font-mono text-xs text-emerald-200">
                {currentStep.output.length === 0 ? (
                  <span className="text-slate-500">No output yet at this step.</span>
                ) : (
                  currentStep.output.map((line, i) => <div key={i}>&gt; {line}</div>)
                )}
              </div>
            </div>
          </div>

          {aiSummary && (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-3 text-xs leading-relaxed text-cyan-100">
              <span className="font-semibold">AI Walkthrough Summary:</span> {aiSummary}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
