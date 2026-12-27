import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  playgroundClient,
  type AlgorithmKey,
  type ExecutionTrace,
  type PlaygroundTemplate,
} from '../api/playgroundClient';
import { CodePlaygroundEditor } from '../components/CodePlaygroundEditor';
import { DryRunVisualizer } from '../components/DryRunVisualizer';
import { useAuth } from '../context/AuthContext';
import type { ProgrammingLanguage } from '../types/auth';

export function PlaygroundPage() {
  const { preferences } = useAuth();
  const [searchParams] = useSearchParams();

  const [templates, setTemplates] = useState<PlaygroundTemplate[]>([]);
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>(
    (searchParams.get('algo') as AlgorithmKey) || 'traversal',
  );
  const [arrayInput, setArrayInput] = useState('10, 20, 30, 40');
  const [targetInput, setTargetInput] = useState('25');
  const [windowInput, setWindowInput] = useState('3');
  const [indexInput, setIndexInput] = useState('1');
  const [valueInput, setValueInput] = useState('99');
  const [promptInput, setPromptInput] = useState('');
  const [includeAiSummary, setIncludeAiSummary] = useState(false);

  const [language, setLanguage] = useState<ProgrammingLanguage>(
    preferences?.preferredLanguage ?? 'Python',
  );
  const [code, setCode] = useState('');
  const [defaultCode, setDefaultCode] = useState('');
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);

  const [trace, setTrace] = useState<ExecutionTrace | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const executeDryRun = useCallback(
    async (opts: {
      algo?: AlgorithmKey;
      prompt?: string;
      arrText?: string;
      targetText?: string;
      winText?: string;
      idxText?: string;
      valText?: string;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const parsedArray = (opts.arrText ?? arrayInput)
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n));

        const res = await playgroundClient.runDryRun({
          algorithm: opts.prompt ? undefined : (opts.algo ?? algorithm),
          prompt: opts.prompt || undefined,
          array: opts.prompt ? undefined : parsedArray.length > 0 ? parsedArray : undefined,
          target: Number(opts.targetText ?? targetInput),
          windowSize: Number(opts.winText ?? windowInput),
          index: Number(opts.idxText ?? indexInput),
          value: Number(opts.valText ?? valueInput),
          includeAiSummary,
        });

        setTrace(res.trace);
        setAiSummary(res.aiSummary);
        setAlgorithm(res.trace.algorithm);
        setDefaultCode(res.trace.referenceCode);
        setCode(res.trace.referenceCode);
        setHighlightedLine(res.trace.steps[0]?.line ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to run dry run.');
      } finally {
        setLoading(false);
      }
    },
    [algorithm, arrayInput, targetInput, windowInput, indexInput, valueInput, includeAiSummary],
  );

  useEffect(() => {
    playgroundClient
      .getTemplates()
      .then((res) => {
        setTemplates(res.templates);
        const initialAlgo = (searchParams.get('algo') as AlgorithmKey) || 'traversal';
        const tpl = res.templates.find((t) => t.algorithm === initialAlgo) ?? res.templates[0];
        if (tpl) {
          const arrText = tpl.defaultArray.join(', ');
          setAlgorithm(tpl.algorithm);
          setArrayInput(arrText);
          if (tpl.defaultTarget !== undefined) setTargetInput(String(tpl.defaultTarget));
          if (tpl.defaultWindowSize !== undefined) setWindowInput(String(tpl.defaultWindowSize));
          if (tpl.defaultIndex !== undefined) setIndexInput(String(tpl.defaultIndex));
          if (tpl.defaultValue !== undefined) setValueInput(String(tpl.defaultValue));
          void executeDryRun({
            algo: tpl.algorithm,
            arrText,
            targetText: tpl.defaultTarget !== undefined ? String(tpl.defaultTarget) : undefined,
            winText:
              tpl.defaultWindowSize !== undefined ? String(tpl.defaultWindowSize) : undefined,
            idxText: tpl.defaultIndex !== undefined ? String(tpl.defaultIndex) : undefined,
            valText: tpl.defaultValue !== undefined ? String(tpl.defaultValue) : undefined,
          });
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load playground templates.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleTemplateChange(nextAlgo: AlgorithmKey) {
    setAlgorithm(nextAlgo);
    const tpl = templates.find((t) => t.algorithm === nextAlgo);
    if (!tpl) return;
    const arrText = tpl.defaultArray.join(', ');
    setArrayInput(arrText);
    if (tpl.defaultTarget !== undefined) setTargetInput(String(tpl.defaultTarget));
    if (tpl.defaultWindowSize !== undefined) setWindowInput(String(tpl.defaultWindowSize));
    if (tpl.defaultIndex !== undefined) setIndexInput(String(tpl.defaultIndex));
    if (tpl.defaultValue !== undefined) setValueInput(String(tpl.defaultValue));
    void executeDryRun({
      algo: nextAlgo,
      arrText,
      targetText: tpl.defaultTarget !== undefined ? String(tpl.defaultTarget) : undefined,
      winText: tpl.defaultWindowSize !== undefined ? String(tpl.defaultWindowSize) : undefined,
      idxText: tpl.defaultIndex !== undefined ? String(tpl.defaultIndex) : undefined,
      valText: tpl.defaultValue !== undefined ? String(tpl.defaultValue) : undefined,
    });
  }

  function handlePromptDryRun(e: FormEvent) {
    e.preventDefault();
    if (!promptInput.trim()) return;
    void executeDryRun({ prompt: promptInput.trim() });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <section className="glass-surface-elevated space-y-4 rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Interactive Code Playground &amp; Dry Run Engine
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Step-by-Step Visual Execution
            </h1>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={includeAiSummary}
              onChange={(e) => setIncludeAiSummary(e.target.checked)}
              className="rounded border-white/20 bg-slate-900 text-indigo-500"
            />
            <span>Include LM Studio AI walkthrough summary</span>
          </label>
        </div>

        {/* Natural-language Dry-Run Request */}
        <form onSubmit={handlePromptDryRun} className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder='Ask for a dry run, e.g. "dry run binary search on [4, 10, 18, 25, 33] for 25"'
            className="flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-400/60"
          />
          <button
            type="submit"
            disabled={loading || !promptInput.trim()}
            className="rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            Run AI Dry Run
          </button>
        </form>

        {/* Parameterized Controls */}
        <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="pg-algo" className="block text-[11px] text-slate-400">
              Algorithm
            </label>
            <select
              id="pg-algo"
              value={algorithm}
              onChange={(e) => handleTemplateChange(e.target.value as AlgorithmKey)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-100"
            >
              {templates.map((t) => (
                <option key={t.algorithm} value={t.algorithm}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pg-array" className="block text-[11px] text-slate-400">
              Sample Array (comma-separated)
            </label>
            <input
              id="pg-array"
              type="text"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100"
            />
          </div>

          {(algorithm === 'binary_search' || algorithm === 'linear_search') && (
            <div>
              <label htmlFor="pg-target" className="block text-[11px] text-slate-400">
                Target Value
              </label>
              <input
                id="pg-target"
                type="number"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100"
              />
            </div>
          )}

          {algorithm === 'sliding_window' && (
            <div>
              <label htmlFor="pg-win" className="block text-[11px] text-slate-400">
                Window Size (k)
              </label>
              <input
                id="pg-win"
                type="number"
                min={1}
                value={windowInput}
                onChange={(e) => setWindowInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100"
              />
            </div>
          )}

          {(algorithm === 'insertion' || algorithm === 'deletion') && (
            <div>
              <label htmlFor="pg-idx" className="block text-[11px] text-slate-400">
                Index
              </label>
              <input
                id="pg-idx"
                type="number"
                min={0}
                value={indexInput}
                onChange={(e) => setIndexInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100"
              />
            </div>
          )}

          {algorithm === 'insertion' && (
            <div>
              <label htmlFor="pg-val" className="block text-[11px] text-slate-400">
                Insert Value
              </label>
              <input
                id="pg-val"
                type="number"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100"
              />
            </div>
          )}

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => void executeDryRun({})}
              disabled={loading}
              className="w-full rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
            >
              {loading ? 'Generating Trace...' : 'Generate Dry Run'}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Split Workspace: Monaco Editor + Visual Dry-Run Player */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <CodePlaygroundEditor
            code={code}
            defaultCode={defaultCode}
            language={language}
            highlightedLine={highlightedLine}
            onChangeCode={setCode}
            onChangeLanguage={setLanguage}
          />
        </div>

        <div className="xl:col-span-7">
          {trace ? (
            <DryRunVisualizer
              trace={trace}
              aiSummary={aiSummary}
              onStepChange={setHighlightedLine}
            />
          ) : (
            <div className="glass-surface rounded-2xl p-8 text-sm text-slate-400">
              Select an algorithm and click &ldquo;Generate Dry Run&rdquo; to step through the
              execution trace.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
