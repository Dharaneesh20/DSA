import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authClient } from '../api/authClient';
import { useAuth } from '../context/AuthContext';
import {
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type DashboardData,
  type KnowledgeLevel,
  type ProgrammingLanguage,
} from '../types/auth';

export function DashboardPage() {
  const { updatePreferences } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingPrefs, setEditingPrefs] = useState(false);
  const [draftLevel, setDraftLevel] = useState<KnowledgeLevel>('Beginner');
  const [draftLanguage, setDraftLanguage] = useState<ProgrammingLanguage>('Python');
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefMessage, setPrefMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.getDashboard();
      setData(res);
      setDraftLevel(res.preferences.knowledgeLevel);
      setDraftLanguage(res.preferences.preferredLanguage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function handleSavePreferences() {
    setSavingPrefs(true);
    setPrefMessage(null);
    try {
      const updated = await updatePreferences({
        knowledgeLevel: draftLevel,
        preferredLanguage: draftLanguage,
      });
      setData((prev) => (prev ? { ...prev, preferences: updated } : prev));
      await loadDashboard();
      setEditingPrefs(false);
      setPrefMessage('Preferences saved to MongoDB and persona.md.');
    } catch (err) {
      setPrefMessage(
        err instanceof Error ? err.message : 'Unable to save preferences.',
      );
    } finally {
      setSavingPrefs(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading your personalized dashboard...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          <p className="font-semibold">Unable to load dashboard</p>
          <p className="mt-1 text-rose-300/90">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-4 rounded-lg bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 -z-10 flex justify-center blur-3xl"
      >
        <div className="h-64 w-[44rem] rounded-full bg-indigo-600/15" />
      </div>

      {/* Welcome & Identity */}
      <section className="glass-surface-elevated flex flex-col justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
            Student Workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Welcome, {data.student.username}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {data.onboarding.isNewStudent
              ? 'Account initialized. Your persona profile is ready for your first DSA topic.'
              : 'Continue building mastery at your own pace.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2.5">
            <div className="text-[11px] text-slate-400">Knowledge Level</div>
            <div className="text-sm font-semibold text-white">
              {data.preferences.knowledgeLevel}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2.5">
            <div className="text-[11px] text-slate-400">Language</div>
            <div className="font-mono text-sm font-semibold text-cyan-200">
              {data.preferences.preferredLanguage}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingPrefs((v) => !v)}
            className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            {editingPrefs ? 'Close Preferences' : 'Change Preferences'}
          </button>
        </div>
      </section>

      {prefMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {prefMessage}
        </div>
      )}

      {/* Inline Preferences Editor */}
      {editingPrefs && (
        <section className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-white">Update Learning Preferences</h2>
          <p className="mt-1 text-xs text-slate-400">
            Changes are saved to MongoDB and synchronized with your Markdown persona file.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-slate-300">
                DSA Knowledge Level
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {KNOWLEDGE_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDraftLevel(level)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                      draftLevel === level
                        ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                        : 'border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300">
                Preferred Programming Language
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROGRAMMING_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setDraftLanguage(lang)}
                    className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition ${
                      draftLanguage === lang
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                        : 'border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditingPrefs(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSavePreferences()}
              disabled={savingPrefs}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
            >
              {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </section>
      )}

      {/* Onboarding Banner for New Students */}
      {data.onboarding.isNewStudent && data.onboarding.message && (
        <section className="rounded-2xl border border-indigo-400/25 bg-indigo-500/10 p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-indigo-100">
                Fresh Start · Onboarding State
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-indigo-200/80">
                {data.onboarding.message}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Key Metrics Row */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="glass-surface rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-400">Current Learning Topic</div>
          <div className="mt-2 text-lg font-semibold text-white">
            {data.currentTopic?.title ?? 'Not started yet'}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {data.currentTopic
              ? 'Active topic in your curriculum'
              : 'Select a recommended starting topic once lessons unlock.'}
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Learning Progress</span>
            <span className="font-mono text-xs text-slate-300">
              {data.progress.overallCompletionPercent}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all"
              style={{ width: `${data.progress.overallCompletionPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            {data.progress.totalLessonsCompleted} lessons completed ·{' '}
            {data.progress.completedTopicsCount} topics mastered
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <div className="text-xs font-medium text-slate-400">Learning Streak</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-white">
              {data.streak.days}
            </span>
            <span className="text-xs text-slate-400">
              {data.streak.days === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {data.streak.days === 0
              ? 'Your streak begins on your first completed study session.'
              : 'Keep your daily momentum going.'}
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recommended Next Lesson */}
        <div className="glass-surface flex flex-col justify-between rounded-2xl p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Recommended Next Lesson
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                {data.recommendedNextLesson.preferredLanguage}
              </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-white">
              {data.recommendedNextLesson.topicTitle}
            </h2>
            <p className="mt-1 text-xs font-medium text-indigo-200">
              {data.recommendedNextLesson.lessonTitle}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
              {data.recommendedNextLesson.summary}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
            <span>Study the structured Arrays module or ask your AI tutor.</span>
            <div className="flex items-center gap-2">
              <Link
                to="/learn/arrays"
                className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-1.5 font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
              >
                Arrays Module
              </Link>
              <Link
                to="/tutor"
                className="rounded-lg bg-indigo-500 px-3.5 py-1.5 font-semibold text-white transition hover:bg-indigo-400"
              >
                AI Tutor →
              </Link>
            </div>
          </div>
        </div>

        {/* Recently Studied Lessons */}
        <div className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-white">Recently Studied Lessons</h2>

          {data.recentLessons.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center">
              <p className="text-sm font-medium text-slate-300">No lessons studied yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Completed and in-progress lessons will appear here automatically as you study.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.recentLessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-100">
                      {lesson.lessonTitle}
                    </div>
                    <div className="text-xs text-slate-400">
                      {lesson.topicTitle} · {lesson.languageUsed}
                    </div>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] capitalize text-slate-300">
                    {lesson.status.replace('_', ' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Practice Question Section */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-white">Practice Questions</h2>
            <p className="mt-1 text-xs text-slate-400">{data.practiceSection.message}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2 text-right">
            <div className="text-[11px] text-slate-500">Solved Problems</div>
            <div className="font-mono text-base font-semibold text-white">
              {data.practiceSection.solvedCount}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
