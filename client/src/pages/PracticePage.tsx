import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type PracticeCatalogProblem,
} from '../api/curriculumClient';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const;
const STATUS_FILTERS = ['All', 'Solved', 'Unsolved'] as const;

const DIFFICULTY_BADGES: Record<string, string> = {
  Easy: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  Medium: 'border-amber-300 bg-amber-50 text-amber-800',
  Hard: 'border-rose-300 bg-rose-50 text-rose-800',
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
        <div className="card p-8 text-sm text-gray-700">Loading practice problems...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">{error}</div>
      </div>
    );
  }

  const solvedCount = problems.filter((p) => p.status === 'completed').length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <header className="stack flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Practice Workspace · Verified LeetCode Links
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            DSA Practice Problems &amp; Notes
          </h1>
          <p className="mt-1 text-xs text-gray-600">
            Manual completion tracking and personal notes. No synthetic submission stats.
          </p>
        </div>

        <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-center">
          <div className="text-[11px] font-medium text-gray-600">Solved</div>
          <div className="font-mono text-base font-bold text-emerald-700">
            {solvedCount}/{problems.length}
          </div>
        </div>
      </header>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">Difficulty:</span>
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficultyFilter(d)}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                difficultyFilter === d
                  ? 'border-[#6366F1] bg-[#EEF2FF] text-[#4338CA]'
                  : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">Status:</span>
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                statusFilter === s
                  ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((prob) => {
          const solved = prob.status === 'completed';
          return (
            <div key={`${prob.lessonSlug}-${prob.slug}`} className="card p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-base font-bold text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-[#4338CA]"
                    >
                      {prob.title} ↗
                    </a>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        DIFFICULTY_BADGES[prob.difficulty]
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    Lesson:{' '}
                    <Link
                      to={`/learn/${prob.topicSlug}/${prob.lessonSlug}`}
                      className="font-semibold text-[#4338CA] hover:underline"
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
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-[#E0E0E0] bg-white text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  {solved ? '✓ Completed' : 'Mark Completed'}
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  aria-label={`Personal notes for ${prob.title}`}
                  value={notesDraft[prob.slug] ?? ''}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({ ...prev, [prob.slug]: e.target.value }))
                  }
                  placeholder="Personal notes (approach, edge cases, complexity takeaways)..."
                  className="flex-1 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-3.5 py-2 text-xs text-gray-900 placeholder-gray-500"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveNote(prob)}
                  disabled={savingSlug === prob.slug}
                  className="rounded-xl border border-[#E0E0E0] bg-white px-4 py-2 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] hover:bg-gray-50 disabled:opacity-50"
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
