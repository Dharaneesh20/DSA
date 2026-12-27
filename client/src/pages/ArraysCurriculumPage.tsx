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
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading topic overview...
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {error ?? 'Unable to load topic.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Topic Overview Header */}
      <section className="glass-surface-elevated space-y-5 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <Link
              to="/learn"
              className="text-xs font-semibold uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
            >
              ← All DSA Modules
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {topic.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">{topic.description}</p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <div className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Lessons</div>
              <div className="font-mono text-base font-semibold text-white">
                {topic.completedLessons}/{topic.totalLessons}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Solved</div>
              <div className="font-mono text-base font-semibold text-cyan-200">
                {topic.solvedProblems}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Est. Effort</div>
              <div className="font-mono text-base font-semibold text-amber-200">
                ~{topic.estimatedHours}h
              </div>
            </div>
          </div>
        </div>

        {/* Learning Objectives & Prerequisites */}
        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 md:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Learning Objectives
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
              {topic.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Prerequisites &amp; Effort Estimate
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              Prerequisites: {topic.prerequisites.join(', ') || 'None'}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{topic.estimatedEffortNote}</p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-xs text-slate-400">
            <span>Topic Progress</span>
            <span className="font-mono text-slate-200">{topic.completionPercent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all"
              style={{ width: `${topic.completionPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Lesson Roadmap */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {topic.lessons.map((lesson) => {
          const isCompleted = lesson.status === 'completed';
          const inProgress = lesson.status === 'in_progress';
          const targetUrl = lesson.lastSectionId
            ? `/learn/${topic.slug}/${lesson.slug}#${lesson.lastSectionId}`
            : `/learn/${topic.slug}/${lesson.slug}`;

          return (
            <Link
              key={lesson.slug}
              to={targetUrl}
              className="glass-surface group flex flex-col justify-between rounded-2xl p-5 transition hover:border-indigo-400/40 hover:bg-white/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-indigo-300">
                    Lesson {String(lesson.order).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      {lesson.completedSectionsCount}/{lesson.totalSectionsCount} sections
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        isCompleted
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : inProgress
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                            : 'border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      {isCompleted ? 'Completed' : inProgress ? 'In Progress' : 'Not started'}
                    </span>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-semibold text-white group-hover:text-indigo-200">
                  {lesson.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {lesson.introduction}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
                <span>
                  {lesson.problemCount} practice{' '}
                  {lesson.problemCount === 1 ? 'problem' : 'problems'}
                </span>
                <span className="font-medium text-indigo-300 transition group-hover:translate-x-0.5">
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
