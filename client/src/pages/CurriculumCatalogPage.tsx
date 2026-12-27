import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type CurriculumCategoryMeta,
  type TopicCatalogItem,
} from '../api/curriculumClient';

const DIFFICULTY_STYLES: Record<string, string> = {
  Beginner: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  Intermediate: 'border-amber-300 bg-amber-50 text-amber-800',
  Experienced: 'border-rose-300 bg-rose-50 text-rose-800',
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
        <div className="card p-8 text-sm text-gray-700">Loading DSA curriculum...</div>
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

  const implementedTopics = topics.filter((t) => t.implemented);
  const totalLessons = implementedTopics.reduce((sum, t) => sum + t.totalLessons, 0);
  const completedLessons = implementedTopics.reduce((sum, t) => sum + t.completedLessons, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="stack flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
            DSA Curriculum Engine · {categories.length} Categories
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Data Structures &amp; Algorithms Roadmap
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-gray-600">
            Structured learning paths organized by dependency across Foundations, Linear
            Structures, Searching &amp; Sorting, Hashing, Trees, Graphs, and Algorithmic
            Techniques.
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-center">
          <div className="text-[11px] font-medium text-gray-600">Active Progress</div>
          <div className="font-mono text-base font-bold text-gray-900">
            {completedLessons}/{totalLessons} lessons
          </div>
        </div>
      </header>

      {categories.map((cat) => {
        const catTopics = topics.filter((t) => t.categoryId === cat.id);
        return (
          <section key={cat.id} className="space-y-4">
            <div className="border-b border-[#E0E0E0] pb-2">
              <h2 className="text-lg font-bold text-gray-900">{cat.title}</h2>
              <p className="text-xs text-gray-600">{cat.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catTopics.map((topic) => {
                const isImplemented = topic.implemented;
                const cardBody = (
                  <div
                    className={`card flex h-full flex-col justify-between p-5 ${
                      isImplemented ? 'border-[#C7D2FE]' : 'opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            DIFFICULTY_STYLES[topic.difficulty]
                          }`}
                        >
                          {topic.difficulty}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isImplemented
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {isImplemented ? 'Available' : 'Planned'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base font-bold text-gray-900">{topic.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                        {topic.description}
                      </p>

                      {topic.prerequisites.length > 0 && (
                        <p className="mt-2 text-[11px] text-gray-500">
                          Prereq: {topic.prerequisites.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#E0E0E0] pt-3">
                      {isImplemented ? (
                        <>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full bg-[#4F46E5]"
                              style={{ width: `${topic.completionPercent}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-700">
                            <span>
                              {topic.completedLessons}/{topic.totalLessons} lessons (
                              {topic.completionPercent}%)
                            </span>
                            <span className="font-semibold text-[#4338CA]">Open →</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] text-gray-500">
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
