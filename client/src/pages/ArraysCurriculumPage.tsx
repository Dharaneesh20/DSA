import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { curriculumClient, type TopicOverview } from '../api/curriculumClient';
import {
  ErrorState,
  LoadingState,
  PageHeader,
  ProgressBar,
  StatusBadge,
  SurfaceCard,
} from '../components/ui/Primitives';

export function ArraysCurriculumPage() {
  const { topicSlug = 'arrays' } = useParams();
  const [topic, setTopic] = useState<TopicOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTopic = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await curriculumClient.getTopic(topicSlug);
      setTopic(res.topic);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load curriculum topic.');
    } finally {
      setLoading(false);
    }
  }, [topicSlug]);

  useEffect(() => {
    void loadTopic();
  }, [loadTopic]);

  if (loading && !topic) return <LoadingState message="Loading topic overview..." />;
  if (error || !topic) return <ErrorState message={error ?? 'Unable to load topic.'} />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/learn"
          className="font-mono text-xs font-semibold text-[#A78BFA] hover:underline"
        >
          ← Back to Curriculum
        </Link>
      </div>

      <PageHeader
        eyebrow="Topic Module"
        title={topic.title}
        description={topic.description}
        actions={
          <>
            <StatusBadge tone="neutral">
              {topic.completedLessons}/{topic.totalLessons} lessons
            </StatusBadge>
            <StatusBadge tone="indigo">{topic.solvedProblems} solved</StatusBadge>
            <StatusBadge tone="amber">~{topic.estimatedHours}h est.</StatusBadge>
          </>
        }
      />

      <SurfaceCard className="space-y-4 p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Learning Objectives
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#A1A1AA]">
              {topic.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Prerequisites &amp; Effort
            </h2>
            <p className="mt-2 text-xs text-white">
              {topic.prerequisites.join(', ') || 'No prerequisites'}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">{topic.estimatedEffortNote}</p>
          </div>
        </div>

        <ProgressBar value={topic.completionPercent} label="Topic Completion" />
      </SurfaceCard>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {topic.lessons.map((lesson) => {
          const isCompleted = lesson.status === 'completed';
          const inProgress = lesson.status === 'in_progress';
          const targetUrl = lesson.lastSectionId
            ? `/learn/${topic.slug}/${lesson.slug}#${lesson.lastSectionId}`
            : `/learn/${topic.slug}/${lesson.slug}`;

          return (
            <Link key={lesson.slug} to={targetUrl} className="block">
              <SurfaceCard className="group flex h-full flex-col justify-between p-5 hover:border-[#7C3AED]/60">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#A78BFA]">
                      Lesson {String(lesson.order).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#71717A]">
                        {lesson.completedSectionsCount}/{lesson.totalSectionsCount}
                      </span>
                      <StatusBadge
                        tone={isCompleted ? 'emerald' : inProgress ? 'amber' : 'neutral'}
                      >
                        {isCompleted ? 'Completed' : inProgress ? 'In progress' : 'Not started'}
                      </StatusBadge>
                    </div>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-white group-hover:text-[#A78BFA]">
                    {lesson.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {lesson.introduction}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#1E1E1E] pt-3 text-xs">
                  <span className="text-[#71717A]">{lesson.problemCount} practice problems</span>
                  <span className="font-semibold text-[#A78BFA]">
                    {lesson.lastSectionId ? 'Resume →' : 'Start lesson →'}
                  </span>
                </div>
              </SurfaceCard>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
