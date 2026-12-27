import { useEffect, useState } from 'react';
import type { ExecutionTrace } from '../api/playgroundClient';
import type { VisualizationKind } from '../types/lessonContent';
import { MermaidDiagram } from './MermaidDiagram';

interface DryRunVisualizerProps {
  trace: ExecutionTrace;
  visualizationType?: VisualizationKind;
  aiSummary?: string | null;
  onStepChange?: (line: number | null) => void;
}

const SPEED_MS: Record<string, number> = {
  '0.5x': 1600,
  '1x': 950,
  '1.5x': 600,
  '2x': 350,
};

function resolveVisualizationKind(
  algorithm: string,
  explicit?: VisualizationKind,
): VisualizationKind {
  if (explicit) return explicit;
  if (algorithm.startsWith('sll_')) return 'singly-linked-list';
  if (algorithm.startsWith('dll_')) return 'doubly-linked-list';
  if (algorithm.startsWith('cll_')) return 'circular-linked-list';
  if (algorithm.startsWith('string_')) return 'string';
  return 'array';
}

export function DryRunVisualizer({
  trace,
  visualizationType,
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
  const kind = resolveVisualizationKind(trace.algorithm, visualizationType);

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

  const getNodeStyle = (idx: number) => {
    const isActive = currentStep.currentIndex === idx;
    const isChanged = currentStep.changedIndices.includes(idx);
    if (isActive) {
      return 'border-[#4F46E5] bg-[#4F46E5] text-white shadow-[3px_3px_0_#C7D2FE]';
    }
    if (isChanged) {
      return 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-[3px_3px_0_#A7F3D0]';
    }
    return 'border-[#E0E0E0] bg-white text-gray-900 shadow-[2px_2px_0_#E0E0E0]';
  };

  const getPointersForIndex = (idx: number) =>
    Object.entries(currentStep.pointers)
      .filter(([, pIdx]) => pIdx === idx)
      .map(([name]) => name);

  return (
    <div className="stack space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E0E0] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Interactive Dry Run · {trace.title}
          </span>
          <p className="mt-0.5 font-mono text-xs text-gray-700">
            Input: {trace.inputSummary} · Final Result: {trace.finalResult}
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-1">
          <button
            type="button"
            onClick={() => setViewMode('state')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === 'state'
                ? 'bg-[#4F46E5] text-white'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            State Visualizer
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flowchart')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
              viewMode === 'flowchart'
                ? 'bg-[#4F46E5] text-white'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Mermaid Flowchart
          </button>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Previous step"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
            className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] hover:bg-gray-50 disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            aria-label={playing ? 'Pause playback' : 'Play execution trace'}
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="button px-4 py-1.5 text-xs"
          >
            {playing ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            aria-label="Next step"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            disabled={stepIdx >= steps.length - 1}
            className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] hover:bg-gray-50 disabled:opacity-40"
          >
            Next
          </button>

          <button
            type="button"
            aria-label="Reset execution trace"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Reset
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono font-medium text-gray-700">
            Step {stepIdx + 1}/{steps.length} · Iter {currentStep.iteration} · Line{' '}
            {currentStep.line}
          </span>

          <select
            aria-label="Execution speed"
            value={speed}
            onChange={(e) => setSpeed(e.target.value as keyof typeof SPEED_MS)}
            className="rounded-lg border border-[#E0E0E0] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-gray-800"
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
          <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-gray-700">
                {kind === 'singly-linked-list'
                  ? 'Singly Linked List Nodes (data | next)'
                  : kind === 'doubly-linked-list'
                    ? 'Doubly Linked List Nodes (prev | data | next)'
                    : kind === 'circular-linked-list'
                      ? 'Circular Linked List Ring (tail.next → head)'
                      : kind === 'string'
                        ? 'Character Sequence State'
                        : 'Contiguous Array State'}
              </span>
              <span className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-900">
                Condition: {currentStep.loopCondition}
              </span>
            </div>

            {kind === 'singly-linked-list' ? (
              <div className="flex flex-wrap items-center gap-2 overflow-x-auto py-2">
                <span className="rounded-md bg-[#EEF2FF] px-2 py-1 font-mono text-[11px] font-bold text-[#4338CA]">
                  head →
                </span>
                {currentStep.arrayState.map((val, idx) => {
                  const pointerNames = getPointersForIndex(idx);
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="flex flex-col items-center gap-1">
                        <div
                          className={`flex items-stretch overflow-hidden rounded-xl border font-mono text-xs font-bold ${getNodeStyle(idx)}`}
                        >
                          <span className="px-3 py-2.5">{val}</span>
                          <span className="border-l border-current/25 px-2 py-2.5 text-[10px] opacity-80">
                            next
                          </span>
                        </div>
                        {pointerNames.length > 0 && (
                          <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4338CA]">
                            {pointerNames.join(', ')}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-sm font-bold text-gray-500">→</span>
                    </div>
                  );
                })}
                <span className="rounded-lg border border-dashed border-gray-400 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-gray-600">
                  NULL
                </span>
              </div>
            ) : kind === 'doubly-linked-list' ? (
              <div className="flex flex-wrap items-center gap-2 overflow-x-auto py-2">
                <span className="rounded-lg border border-dashed border-gray-400 bg-white px-2 py-1.5 font-mono text-[11px] font-semibold text-gray-600">
                  NULL ⇄
                </span>
                {currentStep.arrayState.map((val, idx) => {
                  const pointerNames = getPointersForIndex(idx);
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="flex flex-col items-center gap-1">
                        <div
                          className={`flex items-stretch overflow-hidden rounded-xl border font-mono text-xs font-bold ${getNodeStyle(idx)}`}
                        >
                          <span className="border-r border-current/25 px-2 py-2.5 text-[10px] opacity-80">
                            prev
                          </span>
                          <span className="px-3 py-2.5">{val}</span>
                          <span className="border-l border-current/25 px-2 py-2.5 text-[10px] opacity-80">
                            next
                          </span>
                        </div>
                        {pointerNames.length > 0 && (
                          <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4338CA]">
                            {pointerNames.join(', ')}
                          </span>
                        )}
                      </div>
                      {idx < currentStep.arrayState.length - 1 && (
                        <span className="font-mono text-sm font-bold text-indigo-600">⇄</span>
                      )}
                    </div>
                  );
                })}
                <span className="rounded-lg border border-dashed border-gray-400 bg-white px-2 py-1.5 font-mono text-[11px] font-semibold text-gray-600">
                  ⇄ NULL
                </span>
              </div>
            ) : kind === 'circular-linked-list' ? (
              <div className="space-y-2 overflow-x-auto py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#EEF2FF] px-2 py-1 font-mono text-[11px] font-bold text-[#4338CA]">
                    head →
                  </span>
                  {currentStep.arrayState.map((val, idx) => {
                    const pointerNames = getPointersForIndex(idx);
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <div
                            className={`flex items-stretch overflow-hidden rounded-xl border font-mono text-xs font-bold ${getNodeStyle(idx)}`}
                          >
                            <span className="px-3 py-2.5">{val}</span>
                            <span className="border-l border-current/25 px-2 py-2.5 text-[10px] opacity-80">
                              next
                            </span>
                          </div>
                          {pointerNames.length > 0 && (
                            <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4338CA]">
                              {pointerNames.join(', ')}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-sm font-bold text-indigo-600">→</span>
                      </div>
                    );
                  })}
                  <span className="rounded-lg border border-[#6366F1] bg-[#EEF2FF] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#4338CA]">
                    ↩ wraps to head ({currentStep.arrayState[0] ?? 'empty'})
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {currentStep.arrayState.map((val, idx) => {
                  const pointerNames = getPointersForIndex(idx);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <div
                        className={`flex h-12 min-w-[3rem] items-center justify-center rounded-xl border px-3 font-mono text-sm font-bold transition-all ${getNodeStyle(idx)}`}
                      >
                        {val}
                      </div>
                      <span className="font-mono text-[10px] text-gray-600">[{idx}]</span>
                      {pointerNames.length > 0 && (
                        <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4338CA]">
                          {pointerNames.join(',')}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-sm font-medium text-[#312E81]">
            {currentStep.explanation}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Variable Inspector
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {Object.entries(currentStep.variables).map(([name, value]) => {
                  const changed = prevStep && prevStep.variables[name] !== value;
                  return (
                    <div
                      key={name}
                      className={`rounded-lg border px-3 py-2 font-mono ${
                        changed
                          ? 'border-amber-400 bg-amber-50 text-amber-900'
                          : 'border-[#E0E0E0] bg-white text-gray-900'
                      }`}
                    >
                      <dt className="text-[10px] text-gray-600">{name}</dt>
                      <dd className="mt-0.5 text-xs font-bold">
                        {value === null ? 'null' : String(value)}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Output Generated
              </h3>
              <div className="mt-3 max-h-40 space-y-1 overflow-y-auto font-mono text-xs font-semibold text-emerald-800">
                {currentStep.output.length === 0 ? (
                  <span className="font-normal text-gray-500">No output yet at this step.</span>
                ) : (
                  currentStep.output.map((line, i) => <div key={i}>&gt; {line}</div>)
                )}
              </div>
            </div>
          </div>

          {aiSummary && (
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1E3A8A]">
              <span className="font-bold">AI Walkthrough Summary:</span> {aiSummary}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
