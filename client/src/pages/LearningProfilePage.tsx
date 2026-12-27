import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  analyticsClient,
  type AdaptiveRecommendationItem,
  type LearningAnalyticsResponse,
} from '../api/analyticsClient';
import { useAuth } from '../context/AuthContext';

export function LearningProfilePage() {
  const { updatePreferences } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<LearningAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsClient.getProfile();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load learning profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  async function handleRecommendationAction(rec: AdaptiveRecommendationItem) {
    if (rec.suggestedStrategy) {
      await updatePreferences({ preferredExplanationStyle: rec.suggestedStrategy });
      setFeedback(`Teaching methodology updated to ${rec.suggestedStrategy}.`);
      await loadAnalytics();
      return;
    }
    navigate(rec.actionPath);
  }

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading learning analytics...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {error ?? 'Unable to load learning profile.'}
        </div>
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="glass-surface-elevated flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Learning Analytics &amp; Persona Profile
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Strengths &amp; Growth Areas
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {data.preferences.knowledgeLevel} ·{' '}
            <span className="font-mono text-cyan-200">{data.preferences.preferredLanguage}</span> ·
            Strategy: <span className="capitalize">{data.preferences.preferredExplanationStyle}</span>
          </p>
        </div>

        <Link
          to="/learn/arrays"
          className="rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
        >
          Continue Arrays Module →
        </Link>
      </header>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Summary KPIs */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Lessons Completed', value: String(summary.lessonsCompleted) },
          { label: 'Time Spent', value: `${summary.totalMinutesSpent}m` },
          { label: 'Attempted', value: String(summary.problemsAttempted) },
          { label: 'Solved', value: String(summary.problemsSolved) },
          { label: 'Failed Attempts', value: String(summary.failedAttempts) },
          {
            label: 'Accuracy',
            value:
              summary.overallAccuracyPercent !== null
                ? `${summary.overallAccuracyPercent}%`
                : '—',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-surface rounded-2xl p-4">
            <div className="text-[11px] text-slate-400">{kpi.label}</div>
            <div className="mt-1.5 font-mono text-xl font-semibold text-white">{kpi.value}</div>
          </div>
        ))}
      </section>

      {/* Adaptive Recommendations */}
      <section className="glass-surface rounded-2xl p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
          Adaptive Recommendations
        </h2>
        {data.recommendations.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No revision flags or adaptive switches triggered yet. As you complete lessons and log
            practice attempts, tailored recommendations will appear here.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-4"
              >
                <div>
                  <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-200">
                    {rec.type}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-white">{rec.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRecommendationAction(rec)}
                  className="self-start rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  {rec.actionLabel} →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Strengths & Improvement Areas */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            Strengths &amp; Mastered Concepts
          </h2>
          {data.strengths.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              Complete lessons and solve practice problems to build verified strengths.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-200">
              {data.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
            Improvement Areas &amp; Revision
          </h2>
          {data.improvementAreas.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No repeated struggle areas detected. Isolated mistakes do not trigger permanent
              flags.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-amber-100">
              {data.improvementAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Topic-Wise Accuracy & Improvement Over Time */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-white">Topic-Wise Accuracy</h2>
          {data.topicAccuracy.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No practice attempts logged yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.topicAccuracy.map((t) => (
                <div key={t.lessonSlug} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200">{t.lessonTitle}</span>
                    <span className="font-mono text-slate-300">
                      {t.accuracyPercent}% ({t.solved}/{t.attempts})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                      style={{ width: `${t.accuracyPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-white">Improvement Over Time</h2>
          {data.improvementOverTime.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              Log practice attempts inside lessons to track your accuracy trend over time.
            </p>
          ) : (
            <div className="mt-4 flex items-end gap-2 overflow-x-auto pb-2">
              {data.improvementOverTime.slice(-16).map((pt) => (
                <div key={pt.index} className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[10px] text-slate-400">
                    {pt.cumulativeAccuracyPercent}%
                  </span>
                  <div className="flex h-28 w-6 items-end rounded bg-slate-900 p-0.5">
                    <div
                      className={`w-full rounded-sm ${
                        pt.passed ? 'bg-emerald-400/80' : 'bg-rose-400/80'
                      }`}
                      style={{ height: `${Math.max(10, pt.cumulativeAccuracyPercent)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">#{pt.index}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
