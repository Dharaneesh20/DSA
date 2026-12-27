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
        <div className="card p-8 text-sm text-gray-700">Loading learning analytics...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">
          {error ?? 'Unable to load learning profile.'}
        </div>
      </div>
    );
  }

  const { summary } = data;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <header className="stack flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
            Learning Analytics &amp; Persona Profile
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Strengths &amp; Growth Areas
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {data.preferences.knowledgeLevel} ·{' '}
            <span className="font-mono font-semibold text-[#1D4ED8]">
              {data.preferences.preferredLanguage}
            </span>{' '}
            · Strategy: <span className="capitalize">{data.preferences.preferredExplanationStyle}</span>
          </p>
        </div>

        <Link to="/learn" className="button px-4 py-2 text-xs">
          Continue Curriculum →
        </Link>
      </header>

      {feedback && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          {feedback}
        </div>
      )}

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
          <div key={kpi.label} className="card p-4">
            <div className="text-[11px] font-medium text-gray-600">{kpi.label}</div>
            <div className="mt-1.5 font-mono text-xl font-bold text-gray-900">{kpi.value}</div>
          </div>
        ))}
      </section>

      <section className="card p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">
          Adaptive Recommendations
        </h2>
        {data.recommendations.length === 0 ? (
          <p className="mt-3 text-xs text-gray-600">
            No revision flags or adaptive switches triggered yet. As you complete lessons and log
            practice attempts, tailored recommendations will appear here.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4"
              >
                <div>
                  <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold uppercase text-[#4338CA]">
                    {rec.type}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-gray-900">{rec.title}</h3>
                  <p className="mt-1 text-xs text-gray-600">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRecommendationAction(rec)}
                  className="self-start rounded-lg border border-[#3B82F6] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                >
                  {rec.actionLabel} →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
            Strengths &amp; Mastered Concepts
          </h2>
          {data.strengths.length === 0 ? (
            <p className="mt-3 text-xs text-gray-600">
              Complete lessons and solve practice problems to build verified strengths.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-gray-800">
              {data.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-700">
            Improvement Areas &amp; Revision
          </h2>
          {data.improvementAreas.length === 0 ? (
            <p className="mt-3 text-xs text-gray-600">
              No repeated struggle areas detected. Isolated mistakes do not trigger permanent
              flags.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-amber-900">
              {data.improvementAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-sm font-bold text-gray-900">Topic-Wise Accuracy</h2>
          {data.topicAccuracy.length === 0 ? (
            <p className="mt-3 text-xs text-gray-600">No practice attempts logged yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.topicAccuracy.map((t) => (
                <div key={t.lessonSlug} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-gray-800">{t.lessonTitle}</span>
                    <span className="font-mono font-semibold text-gray-700">
                      {t.accuracyPercent}% ({t.solved}/{t.attempts})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-[#4F46E5]"
                      style={{ width: `${t.accuracyPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-bold text-gray-900">Improvement Over Time</h2>
          {data.improvementOverTime.length === 0 ? (
            <p className="mt-3 text-xs text-gray-600">
              Log practice attempts inside lessons to track your accuracy trend over time.
            </p>
          ) : (
            <div className="mt-4 flex items-end gap-2 overflow-x-auto pb-2">
              {data.improvementOverTime.slice(-16).map((pt) => (
                <div key={pt.index} className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[10px] font-semibold text-gray-700">
                    {pt.cumulativeAccuracyPercent}%
                  </span>
                  <div className="flex h-28 w-6 items-end rounded bg-gray-200 p-0.5">
                    <div
                      className={`w-full rounded-sm ${
                        pt.passed ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                      style={{ height: `${Math.max(10, pt.cumulativeAccuracyPercent)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-gray-500">#{pt.index}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
