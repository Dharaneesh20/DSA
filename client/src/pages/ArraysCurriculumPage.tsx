import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { curriculumClient, type TopicOverview } from '../api/curriculumClient';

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

  if (loading && !topic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card p-8 text-sm text-gray-700">Loading topic overview...</div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">
          {error ?? 'Unable to load topic.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <section className="stack space-y-5 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <Link
              to="/learn"
              className="text-xs font-bold uppercase tracking-wider text-[#4338CA] hover:underline"
            >
              ← All DSA Modules
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {topic.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-gray-700">{topic.description}</p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-center">
              <div className="text-[11px] font-medium text-gray-600">Lessons</div>
              <div className="font-mono text-base font-bold text-gray-900">
                {topic.completedLessons}/{topic.totalLessons}
              </div>
            </div>
            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-center">
              <div className="text-[11px] font-medium text-gray-600">Solved</div>
              <div className="font-mono text-base font-bold text-[#1D4ED8]">
                {topic.solvedProblems}
              </div>
            </div>
            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-center">
              <div className="text-[11px] font-medium text-gray-600">Est. Effort</div>
              <div className="font-mono text-base font-bold text-amber-700">
                ~{topic.estimatedHours}h
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[#E0E0E0] pt-4 md:grid-cols-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
              Learning Objectives
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-700">
              {topic.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Prerequisites &amp; Effort Estimate
            </h2>
            <p className="mt-2 text-xs text-gray-700">
              Prerequisites: {topic.prerequisites.join(', ') || 'None'}
            </p>
            <p className="mt-1 text-[11px] text-gray-500">{topic.estimatedEffortNote}</p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-gray-600">
            <span>Topic Progress</span>
            <span className="font-mono font-bold text-gray-900">{topic.completionPercent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all"
              style={{ width: `${topic.completionPercent}%` }}
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {topic.lessons.map((lesson) => {
          const isCompleted = lesson.status === 'completed';
          const inProgress = lesson.status === 'in_progress';
          const targetUrl = lesson.lastSectionId
            ? `/learn/${topic.slug}/${lesson.slug}#${lesson.lastSectionId}`
            : `/learn/${topic.slug}/${lesson.slug}`;

          return (
            <Link key={lesson.slug} to={targetUrl} className="card group flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#4338CA]">
                    Lesson {String(lesson.order).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-gray-500">
                      {lesson.completedSectionsCount}/{lesson.totalSectionsCount} sections
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isCompleted
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : inProgress
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-[#E0E0E0] bg-[#F5F5F5] text-gray-700'
                      }`}
                    >
                      {isCompleted ? 'Completed' : inProgress ? 'In Progress' : 'Not started'}
                    </span>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-bold text-gray-900 group-hover:text-[#4338CA]">
                  {lesson.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
                  {lesson.introduction}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E0E0E0] pt-3 text-xs text-gray-600">
                <span>
                  {lesson.problemCount} practice{' '}
                  {lesson.problemCount === 1 ? 'problem' : 'problems'}
                </span>
                <span className="font-semibold text-[#4338CA]">
                  {inProgress && lesson.lastSectionId ? 'Resume lesson →' : 'Open lesson →'}
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
