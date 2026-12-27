import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type PracticeCatalogProblem,
} from '../api/curriculumClient';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const;
const STATUS_FILTERS = ['All', 'Solved', 'Unsolved'] as const;

const DIFFICULTY_BADGES: Record<string, string> = {
  Easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Hard: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function PracticePage() {
  const [problems, setProblems] = useState<PracticeCatalogProblem[]>([]);
  const [difficultyFilter, setDifficultyFilter] = useState<(typeof DIFFICULTIES)[number]>('All');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProblems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await curriculumClient.getPracticeProblems();
      setProblems(res.problems);
      const initialNotes: Record<string, string> = {};
      for (const p of res.problems) {
        initialNotes[p.slug] = p.notes ?? '';
      }
      setNotesDraft(initialNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load practice problems.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProblems();
  }, [loadProblems]);

  async function handleToggleStatus(prob: PracticeCatalogProblem) {
    const nextCompleted = prob.status !== 'completed';
    const res = await curriculumClient.toggleProblem(
      prob.topicSlug,
      prob.lessonSlug,
      prob.slug,
      nextCompleted,
    );
    setProblems((prev) =>
      prev.map((item) => (item.slug === prob.slug ? { ...item, status: res.status } : item)),
    );
  }

  async function handleSaveNote(prob: PracticeCatalogProblem) {
    setSavingSlug(prob.slug);
    try {
      const res = await curriculumClient.toggleProblem(
        prob.topicSlug,
        prob.lessonSlug,
        prob.slug,
        undefined,
        notesDraft[prob.slug] ?? '',
      );
      setProblems((prev) =>
        prev.map((item) => (item.slug === prob.slug ? { ...item, notes: res.notes } : item)),
      );
    } finally {
      setSavingSlug(null);
    }
  }

  const filtered = problems.filter((p) => {
    if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
    if (statusFilter === 'Solved' && p.status !== 'completed') return false;
    if (statusFilter === 'Unsolved' && p.status === 'completed') return false;
    return true;
  });

  if (loading && problems.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading practice problems...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {error}
        </div>
      </div>
    );
  }

  const solvedCount = problems.filter((p) => p.status === 'completed').length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-surface-elevated flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Practice Workspace · Verified LeetCode Links
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            DSA Practice Problems &amp; Notes
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Manual completion tracking and personal notes. No synthetic submission stats.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
          <div className="text-[11px] text-slate-400">Solved</div>
          <div className="font-mono text-base font-semibold text-emerald-300">
            {solvedCount}/{problems.length}
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="glass-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Difficulty:</span>
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficultyFilter(d)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                difficultyFilter === d
                  ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                  : 'border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Status:</span>
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                statusFilter === s
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Problem Cards */}
      <div className="space-y-4">
        {filtered.map((prob) => {
          const solved = prob.status === 'completed';
          return (
            <div key={`${prob.lessonSlug}-${prob.slug}`} className="glass-surface rounded-2xl p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-base font-semibold text-white underline decoration-white/20 underline-offset-4 hover:text-cyan-200"
                    >
                      {prob.title} ↗
                    </a>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        DIFFICULTY_BADGES[prob.difficulty]
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Lesson:{' '}
                    <Link
                      to={`/learn/${prob.topicSlug}/${prob.lessonSlug}`}
                      className="text-indigo-300 hover:underline"
                    >
                      {prob.lessonTitle}
                    </Link>{' '}
                    · Pattern: {prob.relatedConcept}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleToggleStatus(prob)}
                  className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                    solved
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {solved ? '✓ Completed' : 'Mark Completed'}
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={notesDraft[prob.slug] ?? ''}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [prob.slug]: e.target.value }))
                  }
                  placeholder="Personal notes (approach, edge cases, complexity takeaways)..."
                  className="flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-indigo-400/50"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveNote(prob)}
                  disabled={savingSlug === prob.slug}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50"
                >
                  {savingSlug === prob.slug ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
