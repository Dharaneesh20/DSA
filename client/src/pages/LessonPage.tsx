import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  curriculumClient,
  type LessonDetailResponse,
  type PersonalizedNotes,
} from '../api/curriculumClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { PROGRAMMING_LANGUAGES, type ProgrammingLanguage } from '../types/auth';

const DIFFICULTY_BADGES: Record<string, string> = {
  Easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Hard: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function LessonPage() {
  const { lessonSlug = 'what-is-an-array' } = useParams();

  const [detail, setDetail] = useState<LessonDetailResponse | null>(null);
  const [selectedLang, setSelectedLang] = useState<ProgrammingLanguage>('Python');
  const [notes, setNotes] = useState<PersonalizedNotes | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingNotes, setGeneratingNotes] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotesError(null);
    try {
      const res = await curriculumClient.getLesson('arrays', lessonSlug);
      setDetail(res);
      setSelectedLang(res.defaultLanguage);
      setNotes(res.personalizedNotes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lesson.');
    } finally {
      setLoading(false);
    }
  }, [lessonSlug]);

  useEffect(() => {
    void loadLesson();
  }, [loadLesson]);

  async function handleGenerateNotes(regenerate: boolean) {
    setGeneratingNotes(true);
    setNotesError(null);
    try {
      const res = await curriculumClient.generateNotes('arrays', lessonSlug, regenerate);
      setNotes({
        markdown: res.markdown,
        knowledgeLevel: res.knowledgeLevel,
        preferredLanguage: res.preferredLanguage,
        modelUsed: res.modelUsed,
        generatedAt: res.generatedAt,
      });
    } catch (err) {
      setNotesError(
        err instanceof Error ? err.message : 'Unable to generate personalized notes.',
      );
    } finally {
      setGeneratingNotes(false);
    }
  }

  async function handleMarkCompleted() {
    if (!detail) return;
    setCompleting(true);
    try {
      await curriculumClient.markCompleted('arrays', lessonSlug);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              lesson: {
                ...prev.lesson,
                status: 'completed',
                completedAt: new Date().toISOString(),
              },
            }
          : prev,
      );
    } finally {
      setCompleting(false);
    }
  }

  async function handleToggleProblem(problemSlug: string, nextCompleted: boolean) {
    if (!detail) return;
    try {
      await curriculumClient.toggleProblem('arrays', lessonSlug, problemSlug, nextCompleted);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              lesson: {
                ...prev.lesson,
                practiceProblems: prev.lesson.practiceProblems.map((p) =>
                  p.slug === problemSlug
                    ? { ...p, status: nextCompleted ? 'completed' : 'not_started' }
                    : p,
                ),
              },
            }
          : prev,
      );
    } catch {
      // Keep UI consistent on failure
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  }

  if (loading && !detail) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading lesson...
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {error ?? 'Lesson not found.'}
        </div>
      </div>
    );
  }

  const { topic, lesson, navigation } = detail;
  const isCompleted = lesson.status === 'completed';
  const activeCode = lesson.codeExamples[selectedLang];

  const complexityRows = [
    { label: 'Best-Case Time', ...lesson.complexity.bestTime },
    { label: 'Average-Case Time', ...lesson.complexity.averageTime },
    { label: 'Worst-Case Time', ...lesson.complexity.worstTime },
    { label: 'Auxiliary Space', ...lesson.complexity.auxiliarySpace },
    { label: 'Total Space', ...lesson.complexity.totalSpace },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Completion */}
      <header className="glass-surface-elevated rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link to="/learn/arrays" className="text-indigo-300 hover:text-indigo-200">
              {topic.title}
            </Link>
            <span>/</span>
            <span className="font-mono">
              Lesson {lesson.order} of {topic.totalLessons}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/playground"
              className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
            >
              Visual Dry Run →
            </Link>
            <button
              type="button"
              onClick={() => void handleMarkCompleted()}
              disabled={isCompleted || completing}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                isCompleted
                  ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                  : 'bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-50'
              }`}
            >
              {isCompleted ? '✓ Completed' : completing ? 'Saving...' : 'Mark as Completed'}
            </button>
          </div>
        </div>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{lesson.introduction}</p>
      </header>

      {/* Concept Explanation */}
      <section className="glass-surface rounded-2xl p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
          Concept Explanation
        </h2>
        <div className="mt-3">
          <MarkdownRenderer content={lesson.conceptExplanation} />
        </div>
      </section>

      {/* AI-Generated Personalized Notes */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
              Personalized AI Notes
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Tailored to your knowledge level, language, and Markdown persona (saved per lesson).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {notes ? (
              <button
                type="button"
                onClick={() => void handleGenerateNotes(true)}
                disabled={generatingNotes}
                className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50"
              >
                {generatingNotes ? 'Regenerating...' : 'Regenerate Explanation'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleGenerateNotes(false)}
                disabled={generatingNotes}
                className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
              >
                {generatingNotes ? 'Generating with LM Studio...' : 'Generate Personalized Notes'}
              </button>
            )}
          </div>
        </div>

        {notesError && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {notesError}
          </div>
        )}

        {notes ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
              <span className="rounded-md bg-white/5 px-2 py-0.5">
                Level: {notes.knowledgeLevel}
              </span>
              <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono">
                {notes.preferredLanguage}
              </span>
              <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono">
                Model: {notes.modelUsed}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
              <MarkdownRenderer content={notes.markdown} />
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-5 text-xs text-slate-400">
            No personalized notes generated for this lesson yet. Click &ldquo;Generate Personalized
            Notes&rdquo; to create and save your custom Markdown study sheet using your local LM
            Studio model.
          </div>
        )}
      </section>

      {/* Code Examples with Language Selector */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            Code Example
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {PROGRAMMING_LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`rounded-lg border px-3 py-1 font-mono text-xs transition ${
                  selectedLang === lang
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                    : 'border-white/10 bg-slate-950/40 text-slate-300 hover:bg-white/5'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#050811]">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-slate-400">
            <span className="font-mono text-cyan-200">{selectedLang}</span>
            <button
              type="button"
              onClick={() => void handleCopyCode(activeCode)}
              className="rounded px-2.5 py-0.5 text-xs text-slate-300 hover:bg-white/10"
            >
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{activeCode}</code>
          </pre>
        </div>
      </section>

      {/* Complexity Analysis */}
      <section className="glass-surface rounded-2xl p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
          Complexity Analysis &amp; Reasoning
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {complexityRows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-white/10 bg-slate-950/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">{row.label}</span>
                <span className="rounded-md bg-indigo-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-indigo-200">
                  {row.notation}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{row.reasoning}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Common Mistakes */}
      <section className="glass-surface rounded-2xl p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
          Common Mistakes
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
          {lesson.commonMistakes.map((mistake) => (
            <li key={mistake}>{mistake}</li>
          ))}
        </ul>
      </section>

      {/* Practice Problems */}
      <section className="glass-surface rounded-2xl p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
          Practice Problems (LeetCode)
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Verified problems ordered by recommended sequence. Track your own completion honestly.
        </p>

        <div className="mt-4 space-y-3">
          {lesson.practiceProblems.map((prob) => {
            const solved = prob.status === 'completed';
            return (
              <div
                key={prob.slug}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">
                      #{prob.recommendedOrder}
                    </span>
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-white underline decoration-white/20 underline-offset-4 hover:text-cyan-200"
                    >
                      {prob.title} ↗
                    </a>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        DIFFICULTY_BADGES[prob.difficulty]
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Concept: {prob.relatedConcept}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleToggleProblem(prob.slug, !solved)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    solved
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {solved ? '✓ Solved' : 'Mark Solved'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <footer className="flex items-center justify-between gap-4 pt-2">
        {navigation.previous ? (
          <Link
            to={`/learn/arrays/${navigation.previous.slug}`}
            className="glass-surface rounded-xl px-4 py-3 text-xs text-slate-200 hover:border-white/25"
          >
            ← {navigation.previous.title}
          </Link>
        ) : (
          <div />
        )}
        {navigation.next ? (
          <Link
            to={`/learn/arrays/${navigation.next.slug}`}
            className="glass-surface rounded-xl px-4 py-3 text-xs text-indigo-200 hover:border-indigo-400/40"
          >
            {navigation.next.title} →
          </Link>
        ) : (
          <Link
            to="/learn/arrays"
            className="glass-surface rounded-xl px-4 py-3 text-xs text-emerald-200 hover:border-emerald-400/40"
          >
            Back to Arrays Overview →
          </Link>
        )}
      </footer>
    </div>
  );
}
