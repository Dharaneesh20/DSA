import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type CurriculumCategoryMeta,
  type TopicCatalogItem,
} from '../api/curriculumClient';

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Intermediate: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Experienced: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function CurriculumCatalogPage() {
  const [categories, setCategories] = useState<CurriculumCategoryMeta[]>([]);
  const [topics, setTopics] = useState<TopicCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await curriculumClient.getAllTopics();
      setCategories(res.categories);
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

  const implementedTopics = topics.filter((t) => t.implemented);
  const totalLessons = implementedTopics.reduce((sum, t) => sum + t.totalLessons, 0);
  const completedLessons = implementedTopics.reduce((sum, t) => sum + t.completedLessons, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="glass-surface-elevated flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            DSA Curriculum Engine · {categories.length} Categories
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Data Structures &amp; Algorithms Roadmap
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Structured learning paths organized by dependency across Foundations, Linear
            Structures, Searching &amp; Sorting, Hashing, Trees, Graphs, and Algorithmic
            Techniques.
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
          <div className="text-[11px] text-slate-400">Active Progress</div>
          <div className="font-mono text-base font-semibold text-white">
            {completedLessons}/{totalLessons} lessons
          </div>
        </div>
      </header>

      {categories.map((cat) => {
        const catTopics = topics.filter((t) => t.categoryId === cat.id);
        return (
          <section key={cat.id} className="space-y-4">
            <div className="border-b border-white/10 pb-2">
              <h2 className="text-lg font-semibold text-white">{cat.title}</h2>
              <p className="text-xs text-slate-400">{cat.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catTopics.map((topic) => {
                const isImplemented = topic.implemented;
                const cardBody = (
                  <div
                    className={`flex h-full flex-col justify-between rounded-2xl p-5 transition ${
                      isImplemented
                        ? 'glass-surface-elevated border-indigo-400/30 hover:border-indigo-400/60 hover:bg-white/[0.05]'
                        : 'glass-surface opacity-70'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            DIFFICULTY_STYLES[topic.difficulty]
                          }`}
                        >
                          {topic.difficulty}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            isImplemented
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-white/5 text-slate-400'
                          }`}
                        >
                          {isImplemented ? 'Available' : 'Planned'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base font-semibold text-white">{topic.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {topic.description}
                      </p>

                      {topic.prerequisites.length > 0 && (
                        <p className="mt-2 text-[11px] text-slate-500">
                          Prereq: {topic.prerequisites.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                      {isImplemented ? (
                        <>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                              style={{ width: `${topic.completionPercent}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-300">
                            <span>
                              {topic.completedLessons}/{topic.totalLessons} lessons (
                              {topic.completionPercent}%)
                            </span>
                            <span className="font-medium text-indigo-300">Open →</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Est. ~{topic.estimatedHours}h</span>
                          <span>Awaiting phase unlock</span>
                        </div>
                      )}
                    </div>
                  </div>
                );

                return isImplemented ? (
                  <Link key={topic.slug} to={`/learn/${topic.slug}`}>
                    {cardBody}
                  </Link>
                ) : (
                  <div key={topic.slug}>{cardBody}</div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
