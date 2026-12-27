import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { curriculumClient, type TopicCatalogItem } from '../api/curriculumClient';

export function CurriculumCatalogPage() {
  const [topics, setTopics] = useState<TopicCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await curriculumClient.getAllTopics();
      setTopics(res.topics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load curriculum.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTopics();
  }, [loadTopics]);

  if (loading && topics.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading DSA curriculum...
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

  const totalLessons = topics.reduce((sum, t) => sum + t.totalLessons, 0);
  const completedLessons = topics.reduce((sum, t) => sum + t.completedLessons, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-surface-elevated flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Complete DSA Curriculum · {topics.length} Modules
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Data Structures &amp; Algorithms Roadmap
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Every topic reuses the same adaptive lesson engine, 5-language code examples,
            personalized AI notes, visual dry runs, and verified LeetCode links with manual
            progress tracking.
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
          <div className="text-[11px] text-slate-400">Total Progress</div>
          <div className="font-mono text-base font-semibold text-white">
            {completedLessons}/{totalLessons} lessons
          </div>
        </div>
      </header>

      <div className="rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
        <span className="font-semibold text-slate-300">External Practice Policy:</span> LeetCode
        does not provide an official public third-party API, so DSA Mentor uses verified canonical
        problem links and compliant manual progress/attempt tracking rather than unauthorized
        scraping.
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic, idx) => (
          <Link
            key={topic.slug}
            to={`/learn/${topic.slug}`}
            className="glass-surface group flex flex-col justify-between rounded-2xl p-5 transition hover:border-indigo-400/40 hover:bg-white/[0.04]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-indigo-300">
                  Module {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {topic.completedLessons}/{topic.totalLessons}
                </span>
              </div>
              <h2 className="mt-2 text-base font-semibold text-white group-hover:text-indigo-200">
                {topic.title}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                {topic.description}
              </p>
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                  style={{ width: `${topic.completionPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{topic.solvedProblems} solved</span>
                <span className="font-medium text-indigo-300">Open module →</span>
              </div>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
