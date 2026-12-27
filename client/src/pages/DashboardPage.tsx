import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authClient } from '../api/authClient';
import {
  BookOpenIcon,
  CheckIcon,
  Code2Icon,
  SparklesIcon,
  TerminalIcon,
} from '../components/ui/Icons';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  StatusBadge,
} from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';
import {
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type DashboardData,
  type KnowledgeLevel,
  type LeetCodeUserStats,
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

  const [leetcodeStats, setLeetcodeStats] = useState<LeetCodeUserStats | null>(null);
  const [leetcodeConfigured, setLeetcodeConfigured] = useState(false);
  const [leetcodeLoading, setLeetcodeLoading] = useState(false);
  const [leetcodeError, setLeetcodeError] = useState<string | null>(null);
  const [leetcodeDraft, setLeetcodeDraft] = useState('');
  const [savingLeetcode, setSavingLeetcode] = useState(false);

  const loadLeetCode = useCallback(async () => {
    setLeetcodeLoading(true);
    setLeetcodeError(null);
    try {
      const res = await authClient.getLeetCodeStats();
      setLeetcodeConfigured(res.configured);
      setLeetcodeStats(res.stats);
    } catch (err) {
      setLeetcodeConfigured(true);
      setLeetcodeStats(null);
      setLeetcodeError(
        err instanceof Error ? err.message : 'Unable to reach local alfa-leetcode-api.',
      );
    } finally {
      setLeetcodeLoading(false);
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.getDashboard();
      setData(res);
      setDraftLevel(res.preferences.knowledgeLevel);
      setDraftLanguage(res.preferences.preferredLanguage);
      setLeetcodeConfigured(Boolean(res.preferences.leetcodeUsername));
      if (res.preferences.leetcodeUsername) {
        void loadLeetCode();
      } else {
        setLeetcodeStats(null);
      }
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
      setPrefMessage('Preferences saved to MongoDB and synchronized with persona.md.');
    } catch (err) {
      setPrefMessage(err instanceof Error ? err.message : 'Unable to save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleConnectLeetCode() {
    const trimmed = leetcodeDraft.trim();
    if (!trimmed) return;
    setSavingLeetcode(true);
    setLeetcodeError(null);
    try {
      await updatePreferences({ leetcodeUsername: trimmed });
      setLeetcodeDraft('');
      await loadDashboard();
    } catch (err) {
      setLeetcodeError(err instanceof Error ? err.message : 'Unable to save LeetCode username.');
    } finally {
      setSavingLeetcode(false);
    }
  }

  if (loading && !data) return <LoadingState message="Initializing Command Center..." />;
  if (error || !data) return <ErrorState message={error ?? 'Unable to load dashboard.'} />;

  const journeySteps = [
    { label: 'PROFILE', done: true },
    { label: 'ARRAYS', done: data.progress.completedTopicsCount >= 1 },
    { label: 'STRINGS', done: data.progress.completedTopicsCount >= 2 },
    { label: 'SINGLY LL', done: data.progress.completedTopicsCount >= 3 },
    { label: 'DOUBLY LL', done: data.progress.completedTopicsCount >= 4 },
    { label: 'CIRCULAR LL', done: data.progress.completedTopicsCount >= 5 },
    { label: 'PRACTICE', done: data.practiceSection.solvedCount > 0 },
  ];
  const completedSteps = journeySteps.filter((s) => s.done).length;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Command Center Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E1E1E] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Command Center</h1>
          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
            <span className="h-1.5 w-1.5 rounded-none bg-emerald-400" />
            <span>
              {data.student.username} // {data.preferences.preferredLanguage} ·{' '}
              {data.preferences.knowledgeLevel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right font-mono">
            <div className="text-[9px] uppercase tracking-[0.16em] text-[#71717A]">STATUS</div>
            <div className="text-xs font-bold text-[#7C3AED]">ACTIVE</div>
          </div>
          <button
            type="button"
            onClick={() => setEditingPrefs((v) => !v)}
            className="rounded-none border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#E4E4E7] transition hover:border-[#7C3AED]/50 hover:text-white"
          >
            {editingPrefs ? 'Close Settings' : 'Preferences'}
          </button>
        </div>
      </header>

      {/* Onboarding / Status Strip */}
      {data.onboarding.isNewStudent && data.onboarding.message && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#7C3AED]/30 bg-[#130E1D] px-4 py-3">
          <div>
            <div className="text-xs font-semibold text-white">Workspace Initialized</div>
            <p className="text-[11px] text-[#A1A1AA]">{data.onboarding.message}</p>
          </div>
          <Link to="/learn" className="button px-3.5 py-1.5 text-xs">
            Start First Lesson →
          </Link>
        </div>
      )}

      {prefMessage && (
        <div className="border border-emerald-500/35 bg-emerald-950/25 px-4 py-2.5 text-xs font-medium text-emerald-300">
          {prefMessage}
        </div>
      )}

      {editingPrefs && (
        <section className="card p-5">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
            Update Learning Preferences
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-[#A1A1AA]">DSA Knowledge Level</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {KNOWLEDGE_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDraftLevel(level)}
                    className={`rounded-none border px-3 py-1.5 text-xs font-medium transition ${
                      draftLevel === level
                        ? 'border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#A1A1AA]">
                Preferred Programming Language
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROGRAMMING_LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setDraftLanguage(lang)}
                    className={`rounded-none border px-3 py-1.5 font-mono text-xs font-medium transition ${
                      draftLanguage === lang
                        ? 'border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingPrefs(false)}
              className="rounded-none border border-[#262626] bg-[#141414] px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSavePreferences()}
              disabled={savingPrefs}
              className="button px-4 py-1.5 text-xs"
            >
              {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </section>
      )}

      {/* YOUR JOURNEY Horizontal Step Bar */}
      <section className="card p-4 sm:p-5">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
          <span className="text-[#A1A1AA]">YOUR JOURNEY</span>
          <span className="text-[#A78BFA]">
            {completedSteps}/{journeySteps.length} Complete
          </span>
        </div>

        <div className="mt-2.5 h-0.5 w-full bg-[#222222]">
          <div
            className="h-full bg-[#7C3AED] transition-all"
            style={{ width: `${Math.round((completedSteps / journeySteps.length) * 100)}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {journeySteps.map((step) => (
            <div key={step.label} className="flex flex-col items-center gap-1.5 text-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-none border text-xs ${
                  step.done
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : 'border-[#262626] bg-[#0D0D0D] text-[#52525B]'
                }`}
              >
                {step.done ? <CheckIcon className="h-3.5 w-3.5" /> : '·'}
              </div>
              <span
                className={`font-mono text-[9px] tracking-wider ${
                  step.done ? 'font-semibold text-[#A78BFA]' : 'text-[#71717A]'
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Compact Quick-Action Tiles */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { to: '/learn', icon: BookOpenIcon, title: 'Open Curriculum', sub: '5 active modules' },
          { to: '/practice', icon: Code2Icon, title: 'Practice Problems', sub: `${data.practiceSection.solvedCount} solved` },
          { to: '/playground', icon: TerminalIcon, title: 'Code Playground', sub: 'Visual dry runs' },
          { to: '/tutor', icon: SparklesIcon, title: 'Ask AI Tutor', sub: 'LM Studio + SearXNG' },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="card flex items-center gap-3 p-3.5 transition hover:border-[#7C3AED]/45"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-[#262626] bg-[#161616] text-[#A1A1AA]">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">{action.title}</div>
                <div className="truncate text-[10px] text-[#71717A]">{action.sub}</div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main Asymmetric Bento Row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Hero Active Track Card */}
        <div className="card flex flex-col justify-between bg-gradient-to-br from-[#0F1713] via-[#111111] to-[#111111] p-6 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                RECOMMENDED NEXT LESSON
              </div>
              <StatusBadge tone="emerald">
                {data.recommendedNextLesson.preferredLanguage}
              </StatusBadge>
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              {data.recommendedNextLesson.topicTitle}
            </h2>
            <p className="mt-1 font-mono text-xs font-semibold text-[#A78BFA]">
              {data.recommendedNextLesson.lessonTitle}
            </p>
            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#A1A1AA]">
              {data.recommendedNextLesson.summary}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F1F1F] pt-4">
            <div className="flex flex-wrap gap-2">
              <Link to="/learn" className="button px-4 py-2 text-xs">
                Explore Curriculum →
              </Link>
              <Link
                to="/tutor"
                className="rounded-none border border-[#2A2A2A] bg-[#161616] px-4 py-2 text-xs font-semibold text-[#E4E4E7] hover:border-[#3A3A3A] hover:text-white"
              >
                Open AI Tutor
              </Link>
            </div>
            <span className="font-mono text-[10px] text-[#71717A]">
              {data.progress.totalLessonsCompleted} LESSONS DONE
            </span>
          </div>
        </div>

        {/* Right Priority Card */}
        <div className="card flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
              <span>PRIORITY</span>
              <span className="text-[#7C3AED]">STREAK: {data.streak.days}D</span>
            </div>
            <h2 className="mt-3 text-base font-bold text-white">
              {data.currentTopic?.title ?? 'Start Your First Topic'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              {data.currentTopic
                ? 'Active topic in your curriculum. Resume from your last completed section.'
                : 'Select Arrays or Strings from the Curriculum to begin tracking progress.'}
            </p>
          </div>

          <div className="mt-6 space-y-4">
            <ProgressBar
              value={data.progress.overallCompletionPercent}
              label="Overall Mastery"
            />
            <div className="flex items-center justify-between border-t border-[#1F1F1F] pt-3">
              <span className="font-mono text-[10px] text-[#71717A]">
                {data.progress.completedTopicsCount} TOPICS MASTERED
              </span>
              <Link to="/learn" className="button px-3.5 py-1.5 text-xs">
                Resume →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* LeetCode Monitor Section */}
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1E1E] pb-3">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
              LEETCODE MONITOR · SELF-HOSTED DOCKER API
            </div>
            <h2 className="mt-1 text-base font-bold text-white">
              {leetcodeConfigured && data.preferences.leetcodeUsername
                ? `LeetCode Stats — ${data.preferences.leetcodeUsername}`
                : 'LeetCode Not Configured'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {leetcodeConfigured && (
              <button
                type="button"
                onClick={() => void loadLeetCode()}
                disabled={leetcodeLoading}
                className="rounded-none border border-[#262626] bg-[#141414] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#E4E4E7] hover:border-[#7C3AED]"
              >
                {leetcodeLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            )}
            <Link
              to="/profile"
              className="rounded-none border border-[#262626] bg-[#141414] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#A78BFA] hover:border-[#7C3AED]"
            >
              Configure in Profile →
            </Link>
          </div>
        </div>

        {!leetcodeConfigured || !data.preferences.leetcodeUsername ? (
          <div className="mt-4 flex flex-col justify-between gap-4 border border-[#7C3AED]/35 bg-[#130E1D] p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-semibold text-white">
                LeetCode username is not configured yet
              </div>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Enter your LeetCode username below (or in Profile) to monitor solved counts and
                recent submissions via your local Docker <code className="font-mono text-[#A78BFA]">alfa-leetcode-api</code>.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <input
                type="text"
                aria-label="LeetCode username"
                value={leetcodeDraft}
                onChange={(e) => setLeetcodeDraft(e.target.value)}
                placeholder="LeetCode username"
                className="rounded-none border border-[#262626] bg-[#0B0B0B] px-3 py-1.5 font-mono text-xs text-white placeholder-[#52525B]"
              />
              <button
                type="button"
                onClick={() => void handleConnectLeetCode()}
                disabled={savingLeetcode || !leetcodeDraft.trim()}
                className="button px-3.5 py-1.5 text-xs"
              >
                {savingLeetcode ? 'Connecting...' : 'Connect'}
              </button>
            </div>
          </div>
        ) : leetcodeError ? (
          <div className="mt-4 border border-rose-500/40 bg-rose-950/25 p-4 text-xs text-rose-300">
            <div className="font-semibold">Unable to fetch LeetCode stats</div>
            <p className="mt-1">{leetcodeError}</p>
            <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
              Ensure <span className="text-white">alfa-leetcode-api</span> is running on{' '}
              <span className="text-[#A78BFA]">http://127.0.0.1:3001</span> via Docker Compose.
            </p>
          </div>
        ) : leetcodeStats ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-[#71717A]">Total Solved</div>
                <div className="mt-1 font-mono text-xl font-bold text-white">
                  {leetcodeStats.totalSolved}
                </div>
              </div>
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-emerald-400">Easy</div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-400">
                  {leetcodeStats.easySolved}
                </div>
              </div>
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-amber-300">Medium</div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-300">
                  {leetcodeStats.mediumSolved}
                </div>
              </div>
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-rose-400">Hard</div>
                <div className="mt-1 font-mono text-xl font-bold text-rose-400">
                  {leetcodeStats.hardSolved}
                </div>
              </div>
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-[#71717A]">Ranking</div>
                <div className="mt-1 font-mono text-base font-bold text-[#A78BFA]">
                  {leetcodeStats.ranking ? `#${leetcodeStats.ranking.toLocaleString()}` : '—'}
                </div>
              </div>
            </div>

            {leetcodeStats.recentSubmissions.length > 0 && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                  Recent Accepted Submissions
                </div>
                <ul className="mt-2 divide-y divide-[#1E1E1E] border border-[#222222] bg-[#0D0D0D]">
                  {leetcodeStats.recentSubmissions.map((sub, i) => (
                    <li
                      key={`${sub.titleSlug}-${i}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                    >
                      <a
                        href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-medium text-white hover:text-[#A78BFA] hover:underline"
                      >
                        {sub.title} ↗
                      </a>
                      <span className="shrink-0 font-mono text-[10px] text-[#71717A]">
                        {sub.lang}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 font-mono text-xs text-[#71717A]">
            Loading LeetCode statistics...
          </div>
        )}
      </section>

      {/* Bottom 3-Column Row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
            Recent Activity
          </div>
          {data.recentLessons.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="No activity yet"
                description="Studied lessons appear here automatically."
              />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#1E1E1E]">
              {data.recentLessons.map((lesson) => (
                <li key={lesson.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {lesson.lessonTitle}
                    </div>
                    <div className="font-mono text-[10px] text-[#71717A]">
                      {lesson.topicTitle} · {lesson.languageUsed}
                    </div>
                  </div>
                  <StatusBadge tone={lesson.status === 'completed' ? 'emerald' : 'amber'}>
                    {lesson.status.replace('_', ' ')}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card flex flex-col justify-between p-5">
          <div>
            <StatusBadge tone="neutral">ANALYTICS</StatusBadge>
            <h3 className="mt-3 text-sm font-bold text-white">
              Learning Profile &amp; Persona
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
              Inspect topic accuracy, adaptive recommendations, and your evolving Markdown persona.
            </p>
          </div>
          <div className="mt-5">
            <Link
              to="/profile"
              className="inline-flex w-full items-center justify-between rounded-none border border-[#262626] bg-[#141414] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#7C3AED]/50"
            >
              <span>Open Learning Profile</span>
              <span className="text-[#7C3AED]">→</span>
            </Link>
            <div className="mt-4 select-none font-mono text-4xl font-bold tracking-tight text-[#7C3AED]">
              dsa.dev
            </div>
          </div>
        </div>

        <div className="card flex flex-col justify-between p-5">
          <div className="border border-[#7C3AED]/30 bg-gradient-to-br from-[#130E1D] to-[#0E0E0E] p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              ACTIVE STUDENT
            </div>
            <div className="mt-1 text-lg font-bold text-[#7C3AED]">ALGORYTHM</div>
            <div className="mt-2 font-mono text-xs text-[#E4E4E7]">
              {data.student.username} · {data.preferences.preferredLanguage}
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <Link
              to="/practice"
              className="flex-1 rounded-none border border-[#262626] bg-[#141414] px-3 py-2 text-center text-xs font-semibold text-[#E4E4E7] hover:border-[#3A3A3A]"
            >
              Practice ({data.practiceSection.solvedCount})
            </Link>
            <Link to="/tutor" className="button flex-1 py-2 text-xs">
              AI Tutor →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
