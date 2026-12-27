import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type PracticeCatalogProblem,
} from '../api/curriculumClient';
import { ExternalLinkIcon, SearchIcon } from '../components/ui/Icons';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  StatusBadge,
  SurfaceCard,
} from '../components/ui/Primitives';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const;
const STATUS_FILTERS = ['All', 'Solved', 'Unsolved'] as const;

const DIFFICULTY_TONE: Record<string, 'emerald' | 'amber' | 'rose'> = {
  Easy: 'emerald',
  Medium: 'amber',
  Hard: 'rose',
};

export function PracticePage() {
  const [problems, setProblems] = useState<PracticeCatalogProblem[]>([]);
  const [difficultyFilter, setDifficultyFilter] = useState<(typeof DIFFICULTIES)[number]>('All');
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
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
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.relatedConcept.toLowerCase().includes(q) ||
        p.lessonTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (loading && problems.length === 0) return <LoadingState message="Loading practice problems..." />;
  if (error) return <ErrorState message={error} />;

  const solvedCount = problems.filter((p) => p.status === 'completed').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Practice Workspace"
        title="DSA Practice Problems & Notes"
        description="Verified LeetCode problems mapped to your curriculum with manual completion tracking and personal notes."
        actions={
          <StatusBadge tone="emerald">
            {solvedCount}/{problems.length} solved
          </StatusBadge>
        }
      />

      <SurfaceCard className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
          <input
            type="text"
            aria-label="Search practice problems"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, pattern, or lesson..."
            className="w-full rounded-none border border-[#262626] bg-[#0B0B0B] py-2 pl-9 pr-3 text-xs text-white placeholder-[#52525B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`rounded-none border px-2.5 py-1 text-xs font-medium transition ${
                  difficultyFilter === d
                    ? 'border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                    : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-none border px-2.5 py-1 text-xs font-medium transition ${
                  statusFilter === s
                    ? 'border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                    : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </SurfaceCard>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching problems"
          description="Try clearing your search query or adjusting the difficulty and status filters."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((prob) => {
            const solved = prob.status === 'completed';
            return (
              <SurfaceCard key={`${prob.lessonSlug}-${prob.slug}`} className="p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-white hover:text-[#A78BFA] hover:underline"
                      >
                        <span>{prob.title}</span>
                        <ExternalLinkIcon className="h-3.5 w-3.5 text-[#71717A]" />
                      </a>
                      <StatusBadge tone={DIFFICULTY_TONE[prob.difficulty] ?? 'neutral'}>
                        {prob.difficulty}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      Lesson:{' '}
                      <Link
                        to={`/learn/${prob.topicSlug}/${prob.lessonSlug}`}
                        className="font-medium text-[#A78BFA] hover:underline"
                      >
                        {prob.lessonTitle}
                      </Link>{' '}
                      · Pattern: {prob.relatedConcept}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleToggleStatus(prob)}
                    className={`shrink-0 rounded-none border px-3.5 py-1.5 text-xs font-semibold transition ${
                      solved
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-[#262626] bg-[#141414] text-[#E4E4E7] hover:border-[#3A3A3A]'
                    }`}
                  >
                    {solved ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                <div className="mt-3.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    aria-label={`Personal notes for ${prob.title}`}
                    value={notesDraft[prob.slug] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [prob.slug]: e.target.value }))
                    }
                    placeholder="Personal notes (approach, edge cases, complexity takeaways)..."
                    className="flex-1 rounded-none border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 text-xs text-white placeholder-[#52525B]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSaveNote(prob)}
                    disabled={savingSlug === prob.slug}
                    className="rounded-none border border-[#262626] bg-[#141414] px-3.5 py-1.5 text-xs font-semibold text-[#E4E4E7] hover:border-[#7C3AED]/50 disabled:opacity-50"
                  >
                    {savingSlug === prob.slug ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
