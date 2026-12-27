import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  analyticsClient,
  type AdaptiveRecommendationItem,
  type LearningAnalyticsResponse,
} from '../api/analyticsClient';
import {
  ErrorState,
  LoadingState,
  PageHeader,
  ProgressBar,
  SectionHeader,
  StatusBadge,
  SurfaceCard,
} from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';

export function LearningProfilePage() {
  const { preferences, updatePreferences } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<LearningAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [leetcodeInput, setLeetcodeInput] = useState(preferences?.leetcodeUsername ?? '');
  const [savingLeetcode, setSavingLeetcode] = useState(false);

  useEffect(() => {
    setLeetcodeInput(preferences?.leetcodeUsername ?? '');
  }, [preferences?.leetcodeUsername]);

  async function handleSaveLeetCode(clear = false) {
    setSavingLeetcode(true);
    setFeedback(null);
    try {
      const nextVal = clear ? null : leetcodeInput.trim() || null;
      await updatePreferences({ leetcodeUsername: nextVal });
      setFeedback(
        nextVal
          ? `LeetCode monitor connected to "${nextVal}".`
          : 'LeetCode username cleared.',
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save LeetCode username.');
    } finally {
      setSavingLeetcode(false);
    }
  }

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

  if (loading && !data) return <LoadingState message="Loading learning analytics..." />;
  if (error || !data) return <ErrorState message={error ?? 'Unable to load learning profile.'} />;

  const { summary } = data;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Learning Analytics & Persona"
        title="Strengths & Growth Areas"
        description={`Level: ${data.preferences.knowledgeLevel} · Language: ${data.preferences.preferredLanguage} · Strategy: ${data.preferences.preferredExplanationStyle}`}
        actions={
          <Link to="/learn" className="button px-4 py-2 text-xs">
            Continue Curriculum →
          </Link>
        }
      />

      {feedback && (
        <div className="rounded-none border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Lessons Done', value: String(summary.lessonsCompleted) },
          { label: 'Time Spent', value: `${summary.totalMinutesSpent}m` },
          { label: 'Attempted', value: String(summary.problemsAttempted) },
          { label: 'Solved', value: String(summary.problemsSolved) },
          { label: 'Failed', value: String(summary.failedAttempts) },
          {
            label: 'Accuracy',
            value:
              summary.overallAccuracyPercent !== null
                ? `${summary.overallAccuracyPercent}%`
                : '—',
          },
        ].map((kpi) => (
          <SurfaceCard key={kpi.label} className="p-4">
            <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">{kpi.label}</div>
            <div className="mt-1.5 font-mono text-xl font-bold text-white">{kpi.value}</div>
          </SurfaceCard>
        ))}
      </section>

      <SurfaceCard className="p-6">
        <SectionHeader
          title="LeetCode Monitor Configuration"
          meta="Connect your LeetCode username to display real stats from your self-hosted Docker alfa-leetcode-api on the Command Center."
        />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            aria-label="LeetCode username"
            value={leetcodeInput}
            onChange={(e) => setLeetcodeInput(e.target.value)}
            placeholder="Enter your LeetCode username (e.g. Dharaneesh20)"
            className="flex-1 rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2 font-mono text-xs text-white placeholder-[#52525B]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={savingLeetcode}
              onClick={() => void handleSaveLeetCode(false)}
              className="button px-4 py-2 text-xs"
            >
              {savingLeetcode ? 'Saving...' : 'Save Username'}
            </button>
            {preferences?.leetcodeUsername && (
              <button
                type="button"
                disabled={savingLeetcode}
                onClick={() => void handleSaveLeetCode(true)}
                className="rounded-none border border-[#262626] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-[#A1A1AA] hover:text-white"
              >
                Disconnect
              </button>
            )}
          </div>
        </div>
      </SurfaceCard>

      <SurfaceCard className="p-6">
        <SectionHeader title="Adaptive Recommendations" />
        {data.recommendations.length === 0 ? (
          <p className="mt-3 text-xs text-[#71717A]">
            No revision flags or adaptive switches triggered yet. As you complete lessons and log
            practice attempts, tailored recommendations will appear here.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-3 rounded-none border border-[#222222] bg-[#0D0D0D] p-4"
              >
                <div>
                  <StatusBadge tone="indigo">{rec.type}</StatusBadge>
                  <h3 className="mt-2 text-sm font-semibold text-white">{rec.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleRecommendationAction(rec)}
                  className="self-start rounded-none border border-[#7C3AED]/40 bg-[#7C3AED]/12 px-3 py-1.5 text-xs font-semibold text-[#A78BFA] hover:bg-[#7C3AED]/20"
                >
                  {rec.actionLabel} →
                </button>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <SurfaceCard className="p-6">
          <SectionHeader title="Strengths & Mastered Concepts" />
          {data.strengths.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A]">
              Complete lessons and solve practice problems to build verified strengths.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#D4D4D8]">
              {data.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </SurfaceCard>

        <SurfaceCard className="p-6">
          <SectionHeader title="Improvement Areas & Revision" />
          {data.improvementAreas.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A]">
              No repeated struggle areas detected. Isolated mistakes do not trigger permanent
              flags.
            </p>
          ) : (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-amber-300">
              {data.improvementAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard className="p-6">
          <SectionHeader title="Topic-Wise Accuracy" />
          {data.topicAccuracy.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A]">No practice attempts logged yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.topicAccuracy.map((t) => (
                <ProgressBar
                  key={t.lessonSlug}
                  value={t.accuracyPercent}
                  label={`${t.lessonTitle} (${t.solved}/${t.attempts})`}
                />
              ))}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="p-6">
          <SectionHeader title="Improvement Over Time" />
          {data.improvementOverTime.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A]">
              Log practice attempts inside lessons to track your accuracy trend over time.
            </p>
          ) : (
            <div className="mt-4 flex items-end gap-2 overflow-x-auto pb-2">
              {data.improvementOverTime.slice(-16).map((pt) => (
                <div key={pt.index} className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[10px] font-semibold text-[#52525B]">
                    {pt.cumulativeAccuracyPercent}%
                  </span>
                  <div className="flex h-28 w-6 items-end rounded-none bg-[#1A1A1A] p-0.5">
                    <div
                      className={`w-full rounded-none ${
                        pt.passed ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                      style={{ height: `${Math.max(10, pt.cumulativeAccuracyPercent)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[#71717A]">#{pt.index}</span>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </section>
    </div>
  );
}
