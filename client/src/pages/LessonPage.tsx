import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { analyticsClient } from '../api/analyticsClient';
import {
  curriculumClient,
  type AiLessonMode,
  type LessonDetailResponse,
  type PersonalizedNotes,
} from '../api/curriculumClient';
import { CodePlaygroundEditor } from '../components/CodePlaygroundEditor';
import { DryRunVisualizer } from '../components/DryRunVisualizer';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { MermaidDiagram } from '../components/MermaidDiagram';
import {
  KNOWLEDGE_LEVELS,
  type KnowledgeLevel,
  type ProgrammingLanguage,
} from '../types/auth';

const AI_MODES: Array<{ mode: AiLessonMode; label: string }> = [
  { mode: 'explain-differently', label: 'Explain Differently' },
  { mode: 'another-example', label: 'Another Example' },
  { mode: 'dry-run', label: 'Show Dry Run' },
  { mode: 'explain-complexity', label: 'Explain Complexity' },
  { mode: 'simplify', label: 'Simplify' },
  { mode: 'advanced', label: 'More Advanced' },
  { mode: 'practice-questions', label: 'Practice Questions' },
];

export function LessonPage() {
  const { topicSlug = 'arrays', lessonSlug = 'what-is-an-array' } = useParams();
  const location = useLocation();

  const [detail, setDetail] = useState<LessonDetailResponse | null>(null);
  const [selectedLang, setSelectedLang] = useState<ProgrammingLanguage>('Python');
  const [editorCode, setEditorCode] = useState('');
  const [activeLevel, setActiveLevel] = useState<KnowledgeLevel>('Beginner');
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');
  const [completedSections, setCompletedSections] = useState<string[]>([]);

  const [notes, setNotes] = useState<PersonalizedNotes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingNotes, setGeneratingNotes] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  // Assessment state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<{
    scorePercent: number;
    passed: boolean;
    results: Array<{ questionId: string; isCorrect: boolean; explanation: string }>;
  } | null>(null);

  // Practice attempt state
  const [attemptProblemSlug, setAttemptProblemSlug] = useState<string | null>(null);
  const [attemptPassed, setAttemptPassed] = useState(true);
  const [attemptMinutes, setAttemptMinutes] = useState(5);
  const [attemptMistakeTag, setAttemptMistakeTag] = useState('Off-by-one error');
  const [savingAttempt, setSavingAttempt] = useState(false);

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotesError(null);
    setAssessmentResult(null);
    setAnswers({});
    try {
      const res = await curriculumClient.getLesson(topicSlug, lessonSlug);
      setDetail(res);
      setSelectedLang(res.defaultLanguage);
      setEditorCode(res.lesson.codeExamples[res.defaultLanguage]);
      setActiveLevel(res.knowledgeLevel);
      setCompletedSections(res.lesson.completedSections ?? []);
      setNotes(res.personalizedNotes);

      const hashId = location.hash.replace('#', '');
      setActiveSectionId(hashId || res.lesson.lastSectionId || 'overview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load lesson.');
    } finally {
      setLoading(false);
    }
  }, [topicSlug, lessonSlug, location.hash]);

  useEffect(() => {
    void loadLesson();
  }, [loadLesson]);

  function handleLanguageSwitch(nextLang: ProgrammingLanguage) {
    setSelectedLang(nextLang);
    if (detail) {
      setEditorCode(detail.lesson.codeExamples[nextLang]);
    }
  }

  async function handleSelectSection(sectionId: string, markComplete = false) {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (markComplete) {
      const alreadyDone = completedSections.includes(sectionId);
      const res = await curriculumClient.updateSection(
        topicSlug,
        lessonSlug,
        sectionId,
        !alreadyDone,
      );
      setCompletedSections(res.completedSections);
    }
  }

  async function handleGenerateAi(mode: AiLessonMode, regenerate = false) {
    setGeneratingNotes(true);
    setNotesError(null);
    try {
      const res = await curriculumClient.generateNotes(topicSlug, lessonSlug, regenerate, mode);
      setNotes({
        markdown: res.markdown,
        knowledgeLevel: res.knowledgeLevel,
        preferredLanguage: res.preferredLanguage,
        modelUsed: res.modelUsed,
        generatedAt: res.generatedAt,
      });
    } catch (err) {
      setNotesError(err instanceof Error ? err.message : 'LM Studio generation failed.');
    } finally {
      setGeneratingNotes(false);
    }
  }

  async function handleSubmitAssessment() {
    const res = await curriculumClient.submitAssessment(topicSlug, lessonSlug, answers);
    setAssessmentResult({
      scorePercent: res.scorePercent,
      passed: res.passed,
      results: res.results,
    });
    if (!completedSections.includes('knowledge-assessment')) {
      setCompletedSections((prev) => [...prev, 'knowledge-assessment']);
    }
  }

  async function handleMarkCompleted() {
    if (!detail) return;
    setCompleting(true);
    try {
      await curriculumClient.markCompleted(topicSlug, lessonSlug);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              lesson: { ...prev.lesson, status: 'completed', completedAt: new Date().toISOString() },
            }
          : prev,
      );
    } finally {
      setCompleting(false);
    }
  }

  async function handleToggleProblem(problemSlug: string, nextCompleted: boolean) {
    if (!detail) return;
    await curriculumClient.toggleProblem(topicSlug, lessonSlug, problemSlug, nextCompleted);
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
  }

  async function handleSaveAttempt(problemSlug: string) {
    setSavingAttempt(true);
    try {
      await analyticsClient.recordAttempt({
        topicSlug,
        lessonSlug,
        problemSlug,
        passed: attemptPassed,
        durationMinutes: attemptMinutes,
        mistakeTag: attemptPassed ? undefined : attemptMistakeTag,
      });
      if (attemptPassed) {
        setDetail((prev) =>
          prev
            ? {
                ...prev,
                lesson: {
                  ...prev.lesson,
                  practiceProblems: prev.lesson.practiceProblems.map((p) =>
                    p.slug === problemSlug ? { ...p, status: 'completed' } : p,
                  ),
                },
              }
            : prev,
        );
      }
      setAttemptProblemSlug(null);
    } finally {
      setSavingAttempt(false);
    }
  }

  if (loading && !detail) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-surface rounded-2xl p-8 text-sm text-slate-300">
          Loading lesson...
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          {error ?? 'Lesson not found.'}
        </div>
      </div>
    );
  }

  const { topic, lesson, universalSections, dryRunTrace, navigation } = detail;
  const isCompleted = lesson.status === 'completed';
  const levelBlock = lesson.levelContent[activeLevel];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      {/* 18-Section Navigation Sidebar */}
      <aside className="glass-surface h-fit w-full shrink-0 rounded-2xl p-4 lg:sticky lg:top-20 lg:w-64">
        <div className="border-b border-white/10 pb-3">
          <Link to={`/learn/${topic.slug}`} className="text-xs text-indigo-300 hover:underline">
            ← {topic.title}
          </Link>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            {completedSections.length}/{universalSections.length} sections done
          </div>
        </div>

        <nav className="mt-3 max-h-[65vh] space-y-1 overflow-y-auto pr-1">
          {universalSections.map((sec) => {
            const done = completedSections.includes(sec.id);
            const active = activeSectionId === sec.id;
            return (
              <div key={sec.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleSelectSection(sec.id, true)}
                  title="Toggle section completion"
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                    done
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/20 text-transparent hover:border-white/40'
                  }`}
                >
                  ✓
                </button>
                <button
                  type="button"
                  onClick={() => void handleSelectSection(sec.id, false)}
                  className={`flex-1 truncate rounded-lg px-2 py-1 text-left text-xs transition ${
                    active
                      ? 'bg-indigo-500/20 font-medium text-white'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {sec.title}
                </button>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main 18-Section Educational Content */}
      <main className="min-w-0 flex-1 space-y-6">
        {/* 1. Overview */}
        <section id="overview" className="glass-surface-elevated rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-400">
              Lesson {lesson.order} of {topic.totalLessons}
            </span>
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
              {isCompleted ? '✓ Lesson Completed' : completing ? 'Saving...' : 'Mark Lesson Completed'}
            </button>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{lesson.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{lesson.introduction}</p>
        </section>

        {/* 2. Learning Objectives & 3. Prerequisites */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section id="learning-objectives" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              2. Learning Objectives
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
              {lesson.learningObjectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </section>

          <section id="prerequisites" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              3. Prerequisites
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
              {lesson.prerequisites.map((pre) => (
                <li key={pre}>{pre}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* 4. Fundamental Concepts (Dynamic Knowledge Level) */}
        <section id="fundamental-concepts" className="glass-surface space-y-4 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
              4. Fundamental Concepts ({activeLevel})
            </h2>
            <div className="flex gap-1.5">
              {KNOWLEDGE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveLevel(lvl)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                    activeLevel === lvl
                      ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                      : 'border-white/10 text-slate-400 hover:bg-white/5'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-4 text-xs text-indigo-100">
            <div className="font-semibold">{levelBlock.focusTitle}</div>
            <p className="mt-1 leading-relaxed">{levelBlock.explanation}</p>
            <p className="mt-2 text-indigo-200/90">
              <span className="font-semibold">Walkthrough:</span> {levelBlock.walkthrough}
            </p>
          </div>

          <MarkdownRenderer content={lesson.conceptExplanation} />
        </section>

        {/* 5. Internal Working & 6. Visual Explanation */}
        <section id="internal-working" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            5. Internal Working
          </h2>
          <div className="mt-2">
            <MarkdownRenderer content={lesson.internalWorking} />
          </div>
        </section>

        <section id="visual-explanation" className="glass-surface space-y-3 rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            6. Visual Explanation (Control Flow)
          </h2>
          <MermaidDiagram chart={lesson.mermaidDiagram} />
        </section>

        {/* 7. Operations & Algorithms + 8. Step-by-Step Dry Runs */}
        <section id="operations-and-algorithms" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
            7. Operations &amp; Algorithms
          </h2>
          <p className="mt-2 text-xs text-slate-300">
            Key Takeaway ({activeLevel}): {levelBlock.keyTakeaway}
          </p>
        </section>

        <section id="step-by-step-dry-runs">
          {dryRunTrace && <DryRunVisualizer trace={dryRunTrace} />}
        </section>

        {/* 9. Language Implementation (Monaco Editor, preserves progress) */}
        <section id="language-implementation" className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
            9. Language-Specific Implementation
          </h2>
          <CodePlaygroundEditor
            code={editorCode}
            defaultCode={lesson.codeExamples[selectedLang]}
            language={selectedLang}
            onChangeCode={setEditorCode}
            onChangeLanguage={handleLanguageSwitch}
          />
        </section>

        {/* 10. Time Complexity & 11. Space Complexity */}
        <section id="time-complexity" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
            10. Time Complexity
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { label: 'Best Case', ...lesson.complexity.bestTime },
              { label: 'Average Case', ...lesson.complexity.averageTime },
              { label: 'Worst Case', ...lesson.complexity.worstTime },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{item.label}</span>
                  <span className="font-mono font-semibold text-indigo-200">{item.notation}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">{item.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="space-complexity" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            11. Space Complexity
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { label: 'Auxiliary Space', ...lesson.complexity.auxiliarySpace },
              { label: 'Total Space', ...lesson.complexity.totalSpace },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{item.label}</span>
                  <span className="font-mono font-semibold text-cyan-200">{item.notation}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">{item.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 12. Optimization, 13. Common Mistakes, 14. Patterns */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <section id="optimization-techniques" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              12. Optimization
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
              {lesson.optimizationTechniques.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>

          <section id="common-mistakes" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              13. Common Mistakes
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
              {lesson.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>

          <section id="problem-solving-patterns" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              14. Patterns
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
              {lesson.problemSolvingPatterns.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* AI Tutor Panel with 7 Modes */}
        <section className="glass-surface rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
              AI Tutor &amp; Personalized Notes
            </h2>
            <button
              type="button"
              onClick={() => void handleGenerateAi('default', Boolean(notes))}
              disabled={generatingNotes}
              className="rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
            >
              {generatingNotes ? 'Generating...' : notes ? 'Regenerate Notes' : 'Generate Notes'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {AI_MODES.map((m) => (
              <button
                key={m.mode}
                type="button"
                disabled={generatingNotes}
                onClick={() => void handleGenerateAi(m.mode, true)}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10 disabled:opacity-50"
              >
                {m.label}
              </button>
            ))}
          </div>

          {notesError && (
            <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {notesError}
            </div>
          )}

          {notes && (
            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/60 p-4">
              <MarkdownRenderer content={notes.markdown} />
            </div>
          )}
        </section>

        {/* 15. Practice Problems */}
        <section id="practice-problems" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            15. Practice Problems
          </h2>
          <div className="mt-4 space-y-3">
            {lesson.practiceProblems.map((prob) => {
              const solved = prob.status === 'completed';
              return (
                <div
                  key={prob.slug}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-white underline decoration-white/20 hover:text-cyan-200"
                    >
                      #{prob.recommendedOrder} {prob.title} ({prob.difficulty}) ↗
                    </a>
                    <p className="mt-1 text-xs text-slate-400">Concept: {prob.relatedConcept}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAttemptProblemSlug(attemptProblemSlug === prob.slug ? null : prob.slug)
                      }
                      className="rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1.5 text-xs text-indigo-200"
                    >
                      Log Attempt
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleProblem(prob.slug, !solved)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                        solved
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {solved ? '✓ Solved' : 'Mark Solved'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {attemptProblemSlug && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-indigo-400/30 bg-slate-950/80 p-4 text-xs">
              <select
                value={attemptPassed ? 'passed' : 'failed'}
                onChange={(e) => setAttemptPassed(e.target.value === 'passed')}
                className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-slate-200"
              >
                <option value="passed">Passed</option>
                <option value="failed">Failed Attempt</option>
              </select>
              <input
                type="number"
                min={1}
                max={240}
                value={attemptMinutes}
                onChange={(e) => setAttemptMinutes(Number(e.target.value))}
                className="w-16 rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-slate-100"
              />
              {!attemptPassed && (
                <select
                  value={attemptMistakeTag}
                  onChange={(e) => setAttemptMistakeTag(e.target.value)}
                  className="rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-slate-200"
                >
                  <option value="Off-by-one error">Off-by-one error</option>
                  <option value="Wrong loop boundary">Wrong loop boundary</option>
                  <option value="Edge case (empty/single)">Edge case (empty/single)</option>
                  <option value="Time Limit Exceeded">Time Limit Exceeded</option>
                </select>
              )}
              <button
                type="button"
                disabled={savingAttempt}
                onClick={() => void handleSaveAttempt(attemptProblemSlug)}
                className="rounded-lg bg-indigo-500 px-3.5 py-1.5 font-semibold text-white"
              >
                Save Attempt
              </button>
            </div>
          )}
        </section>

        {/* 16. Knowledge Assessment */}
        <section id="knowledge-assessment" className="glass-surface rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-300">
            16. Knowledge Assessment
          </h2>
          <div className="mt-4 space-y-4">
            {lesson.assessment.map((q) => (
              <div key={q.id} className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-sm font-medium text-white">{q.question}</p>
                <div className="mt-2.5 space-y-1.5">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5"
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === oIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleSubmitAssessment()}
            className="mt-4 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
          >
            Submit Assessment
          </button>

          {assessmentResult && (
            <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/70 p-4 text-xs">
              <div className="font-semibold text-white">
                Score: {assessmentResult.scorePercent}% (
                {assessmentResult.passed ? 'Passed' : 'Review Recommended'})
              </div>
              <ul className="mt-2 space-y-1 text-slate-300">
                {assessmentResult.results.map((r) => (
                  <li key={r.questionId}>
                    {r.isCorrect ? '✓' : '✗'} {r.explanation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 17. Topic Summary & 18. Revision */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section id="topic-summary" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              17. Topic Summary
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{lesson.topicSummary}</p>
          </section>

          <section id="revision" className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              18. Revision Checklist
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
              {lesson.revisionChecklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Navigation Footer */}
        <footer className="flex items-center justify-between pt-2">
          {navigation.previous ? (
            <Link
              to={`/learn/${topic.slug}/${navigation.previous.slug}`}
              className="glass-surface rounded-xl px-4 py-3 text-xs text-slate-200 hover:border-white/25"
            >
              ← {navigation.previous.title}
            </Link>
          ) : (
            <div />
          )}
          {navigation.next ? (
            <Link
              to={`/learn/${topic.slug}/${navigation.next.slug}`}
              className="glass-surface rounded-xl px-4 py-3 text-xs text-indigo-200 hover:border-indigo-400/40"
            >
              {navigation.next.title} →
            </Link>
          ) : (
            <Link
              to={`/learn/${topic.slug}`}
              className="glass-surface rounded-xl px-4 py-3 text-xs text-emerald-200"
            >
              Back to {topic.title} →
            </Link>
          )}
        </footer>
      </main>
    </div>
  );
}
