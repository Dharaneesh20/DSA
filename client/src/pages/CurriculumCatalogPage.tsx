import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type CurriculumCategoryMeta,
  type TopicCatalogItem,
} from '../api/curriculumClient';
import {
  ErrorState,
  LoadingState,
  PageHeader,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from '../components/ui/Primitives';

const DIFFICULTY_TONE: Record<string, 'emerald' | 'amber' | 'rose'> = {
  Beginner: 'emerald',
  Intermediate: 'amber',
  Experienced: 'rose',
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

  if (loading && topics.length === 0) return <LoadingState message="Loading DSA curriculum..." />;
  if (error) return <ErrorState message={error} />;

  const implementedTopics = topics.filter((t) => t.implemented);
  const totalLessons = implementedTopics.reduce((sum, t) => sum + t.totalLessons, 0);
  const completedLessons = implementedTopics.reduce((sum, t) => sum + t.completedLessons, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow={`${categories.length} Categories`}
        title="Data Structures & Algorithms Curriculum"
        description="Structured learning paths organized by dependency across Foundations, Linear Structures, Searching & Sorting, Hashing, Trees, Graphs, and Algorithmic Techniques."
        actions={
          <StatusBadge tone="indigo">
            {completedLessons}/{totalLessons} lessons completed
          </StatusBadge>
        }
      />

      {categories.map((cat) => {
        const catTopics = topics.filter((t) => t.categoryId === cat.id);
        return (
          <section key={cat.id} className="space-y-3">
            <div className="border-b border-[#222222] pb-2">
              <h2 className="text-base font-semibold text-white">{cat.title}</h2>
              <p className="text-xs text-[#71717A]">{cat.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {catTopics.map((topic) => {
                const isImplemented = topic.implemented;
                const cardBody = (
                  <SurfaceCard
                    className={`flex h-full flex-col justify-between p-5 ${
                      isImplemented ? 'hover:border-[#7C3AED]/60' : 'opacity-65'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge tone={DIFFICULTY_TONE[topic.difficulty] ?? 'neutral'}>
                          {topic.difficulty}
                        </StatusBadge>
                        <StatusBadge tone={isImplemented ? 'emerald' : 'neutral'}>
                          {isImplemented ? 'Available' : 'Planned'}
                        </StatusBadge>
                      </div>

                      <h3 className="mt-3 text-base font-semibold text-white">
                        {topic.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                        {topic.description}
                      </p>

                      {topic.prerequisites.length > 0 && (
                        <p className="mt-2.5 text-[11px] text-[#71717A]">
                          Prereq: {topic.prerequisites.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#1E1E1E] pt-3">
                      {isImplemented ? (
                        <div className="space-y-2">
                          <ProgressBar value={topic.completionPercent} />
                          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                            <span className="font-mono">
                              {topic.completedLessons}/{topic.totalLessons} lessons
                            </span>
                            <span className="font-semibold text-[#A78BFA]">Open module →</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                          <span className="font-mono">~{topic.estimatedHours}h est.</span>
                          <span>Awaiting unlock</span>
                        </div>
                      )}
                    </div>
                  </SurfaceCard>
                );

                return isImplemented ? (
                  <Link key={topic.slug} to={`/learn/${topic.slug}`} className="block h-full">
                    {cardBody}
                  </Link>
                ) : (
                  <div key={topic.slug} className="h-full">
                    {cardBody}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
