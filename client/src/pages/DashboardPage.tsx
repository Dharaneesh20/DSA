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
      setPrefMessage(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card p-8 text-sm text-gray-700">
          Loading your personalized dashboard...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card border-rose-300 bg-rose-50 p-6 text-sm text-rose-900">
          <p className="font-semibold">Unable to load dashboard</p>
          <p className="mt-1 text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Stack */}
      <section className="stack flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
            Student Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Welcome, {data.student.username}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {data.onboarding.isNewStudent
              ? 'Account initialized. Your persona profile is ready for your first DSA topic.'
              : 'Continue building mastery at your own pace.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5">
            <div className="text-[11px] font-medium text-gray-600">Knowledge Level</div>
            <div className="text-sm font-bold text-gray-900">
              {data.preferences.knowledgeLevel}
            </div>
          </div>
          <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5">
            <div className="text-[11px] font-medium text-gray-600">Language</div>
            <div className="font-mono text-sm font-bold text-[#1D4ED8]">
              {data.preferences.preferredLanguage}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingPrefs((v) => !v)}
            className="rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] transition hover:bg-gray-50"
          >
            {editingPrefs ? 'Close Preferences' : 'Change Preferences'}
          </button>
        </div>
      </section>

      {prefMessage && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          {prefMessage}
        </div>
      )}

      {/* Inline Preferences Editor */}
      {editingPrefs && (
        <section className="card p-6">
          <h2 className="text-sm font-bold text-gray-900">Update Learning Preferences</h2>
          <p className="mt-1 text-xs text-gray-600">
            Changes are saved to MongoDB and synchronized with your Markdown persona file.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-gray-800">
                DSA Knowledge Level
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {KNOWLEDGE_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDraftLevel(level)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                      draftLevel === level
                        ? 'border-[#6366F1] bg-[#EEF2FF] text-[#4338CA]'
                        : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-gray-800">
                Preferred Programming Language
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROGRAMMING_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setDraftLanguage(lang)}
                    className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition ${
                      draftLanguage === lang
                        ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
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
              className="rounded-lg border border-[#E0E0E0] bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSavePreferences()}
              disabled={savingPrefs}
              className="button px-4 py-2 text-xs disabled:opacity-50"
            >
              {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </section>
      )}

      {/* Onboarding Banner */}
      {data.onboarding.isNewStudent && data.onboarding.message && (
        <section className="rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-5 shadow-[var(--elevation-1)]">
          <h2 className="text-sm font-bold text-[#3730A3]">
            Fresh Start · Onboarding State
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4338CA]">
            {data.onboarding.message}
          </p>
        </section>
      )}

      {/* Key Metrics Row */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold text-gray-600">Current Learning Topic</div>
          <div className="mt-2 text-lg font-bold text-gray-900">
            {data.currentTopic?.title ?? 'Not started yet'}
          </div>
          <p className="mt-1 text-xs text-gray-600">
            {data.currentTopic
              ? 'Active topic in your curriculum'
              : 'Select a recommended starting topic from the curriculum.'}
          </p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-600">Learning Progress</span>
            <span className="font-mono text-xs font-bold text-gray-900">
              {data.progress.overallCompletionPercent}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all"
              style={{ width: `${data.progress.overallCompletionPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-gray-600">
            {data.progress.totalLessonsCompleted} lessons completed ·{' '}
            {data.progress.completedTopicsCount} topics mastered
          </p>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold text-gray-600">Learning Streak</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-gray-900">
              {data.streak.days}
            </span>
            <span className="text-xs text-gray-600">
              {data.streak.days === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-600">
            {data.streak.days === 0
              ? 'Your streak begins on your first completed study session.'
              : 'Keep your daily momentum going.'}
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recommended Next Lesson */}
        <div className="card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Recommended Next Lesson
              </span>
              <span className="rounded-full border border-[#E0E0E0] bg-[#F5F5F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gray-800">
                {data.recommendedNextLesson.preferredLanguage}
              </span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-gray-900">
              {data.recommendedNextLesson.topicTitle}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#4338CA]">
              {data.recommendedNextLesson.lessonTitle}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-700">
              {data.recommendedNextLesson.summary}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-3 text-xs text-gray-700">
            <span>Study the structured DSA modules or ask your AI tutor.</span>
            <div className="flex items-center gap-2">
              <Link
                to="/learn"
                className="rounded-lg border border-[#3B82F6] bg-[#EFF6FF] px-3.5 py-1.5 font-semibold text-[#1D4ED8] transition hover:bg-blue-100"
              >
                Explore Curriculum
              </Link>
              <Link to="/tutor" className="button px-3.5 py-1.5 text-xs">
                AI Tutor →
              </Link>
            </div>
          </div>
        </div>

        {/* Recently Studied Lessons */}
        <div className="card p-6">
          <h2 className="text-sm font-bold text-gray-900">Recently Studied Lessons</h2>

          {data.recentLessons.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#E0E0E0] bg-[#F5F5F5] p-6 text-center">
              <p className="text-sm font-semibold text-gray-800">No lessons studied yet</p>
              <p className="mt-1 text-xs text-gray-600">
                Completed and in-progress lessons will appear here automatically as you study.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.recentLessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {lesson.lessonTitle}
                    </div>
                    <div className="text-xs text-gray-600">
                      {lesson.topicTitle} · {lesson.languageUsed}
                    </div>
                  </div>
                  <span className="rounded-full border border-[#E0E0E0] bg-white px-2.5 py-0.5 text-[11px] font-medium capitalize text-gray-700">
                    {lesson.status.replace('_', ' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Practice Question Section */}
      <section className="card p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Practice Questions</h2>
            <p className="mt-1 text-xs text-gray-600">
              Track your solved LeetCode problems and personal notes in the Practice workspace.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2 text-right">
              <div className="text-[11px] text-gray-600">Solved Problems</div>
              <div className="font-mono text-base font-bold text-gray-900">
                {data.practiceSection.solvedCount}
              </div>
            </div>
            <Link to="/practice" className="button px-4 py-2 text-xs">
              Open Practice →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
