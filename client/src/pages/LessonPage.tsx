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
import { StructuredBlockRenderer } from '../components/StructuredBlockRenderer';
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [notes, setNotes] = useState<PersonalizedNotes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingNotes, setGeneratingNotes] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<{
    scorePercent: number;
    passed: boolean;
    results: Array<{ questionId: string; isCorrect: boolean; explanation: string }>;
  } | null>(null);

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

  async function handleLanguageSwitch(nextLang: ProgrammingLanguage) {
    setSelectedLang(nextLang);
    setNotesError(null);
    if (detail) {
      setEditorCode(detail.lesson.codeExamples[nextLang]);
    }
    try {
      const res = await curriculumClient.getLesson(topicSlug, lessonSlug, activeLevel, nextLang);
      setDetail(res);
      setEditorCode(res.lesson.codeExamples[nextLang]);
      setNotes(res.personalizedNotes);
    } catch {
      // Keep local editor code switch if refresh fails
    }
  }

  async function handleLevelSwitch(nextLevel: KnowledgeLevel) {
    setActiveLevel(nextLevel);
    setNotesError(null);
    try {
      const res = await curriculumClient.getLesson(topicSlug, lessonSlug, nextLevel, selectedLang);
      setDetail(res);
      setNotes(res.personalizedNotes);
    } catch {
      // Keep current lesson state if level refresh fails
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
      const res = await curriculumClient.generateNotes(
        topicSlug,
        lessonSlug,
        regenerate,
        mode,
        activeLevel,
        selectedLang,
      );
      setNotes({
        markdown: res.markdown,
        structuredContent: res.structuredContent,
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
        <div className="card p-8 text-sm text-gray-700">Loading lesson...</div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card border-rose-300 bg-rose-50 p-6 text-sm text-rose-800">
          {error ?? 'Lesson not found.'}
        </div>
      </div>
    );
  }

  const { topic, lesson, universalSections, dryRunTrace, navigation, structuredLesson } = detail;
  const isCompleted = lesson.status === 'completed';
  const levelBlock = lesson.levelContent[activeLevel];
  const progressPercent = Math.round(
    (completedSections.length / Math.max(1, universalSections.length)) * 100,
  );
  const sectionMap = new Map(
    (structuredLesson?.sections ?? []).map((sec) => [sec.id, sec]),
  );

  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      {/* LEFT: Collapsible 18-Section Navigation Sidebar */}
      <aside className="card h-fit w-full shrink-0 p-4 lg:sticky lg:top-20 lg:w-60">
        <div className="flex items-center justify-between border-b border-[#E0E0E0] pb-3">
          <div>
            <Link to={`/learn/${topic.slug}`} className="text-xs font-semibold text-[#4338CA] hover:underline">
              ← {topic.title}
            </Link>
            <div className="mt-1 font-mono text-[11px] text-gray-600">
              {completedSections.length}/{universalSections.length} sections done
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-expanded={mobileNavOpen}
            aria-label="Toggle lesson sections navigation"
            className="rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold text-gray-700 lg:hidden"
          >
            {mobileNavOpen ? 'Hide' : 'Sections'}
          </button>
        </div>

        <nav
          aria-label="Lesson sections"
          className={`mt-3 max-h-[65vh] space-y-1 overflow-y-auto pr-1 ${
            mobileNavOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {universalSections.map((sec) => {
            const done = completedSections.includes(sec.id);
            const active = activeSectionId === sec.id;
            return (
              <div key={sec.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={`Mark ${sec.title} as ${done ? 'incomplete' : 'complete'}`}
                  onClick={() => void handleSelectSection(sec.id, true)}
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                    done
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-gray-300 bg-white text-transparent hover:border-gray-500'
                  }`}
                >
                  ✓
                </button>
                <button
                  type="button"
                  onClick={() => void handleSelectSection(sec.id, false)}
                  className={`flex-1 truncate rounded-lg px-2 py-1 text-left text-xs transition ${
                    active
                      ? 'bg-[#EEF2FF] font-semibold text-[#4338CA]'
                      : 'text-gray-700 hover:bg-gray-100'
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
        <section id="overview" className="stack p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-semibold text-gray-600">
              Lesson {lesson.order} of {topic.totalLessons}
            </span>
            <button
              type="button"
              onClick={() => void handleMarkCompleted()}
              disabled={isCompleted || completing}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                isCompleted
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'button px-4 py-2 text-xs disabled:opacity-50'
              }`}
            >
              {isCompleted ? '✓ Lesson Completed' : completing ? 'Saving...' : 'Mark Lesson Completed'}
            </button>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">{lesson.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">{lesson.introduction}</p>
        </section>

        {/* 2. Learning Objectives & 3. Prerequisites */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section id="learning-objectives" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
              2. Learning Objectives
            </h2>
            <div className="mt-2.5">
              {sectionMap.get('learning-objectives') ? (
                <StructuredBlockRenderer blocks={sectionMap.get('learning-objectives')!.blocks} />
              ) : (
                <ul className="list-disc space-y-1.5 pl-4 text-xs text-gray-700">
                  {lesson.learningObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section id="prerequisites" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              3. Prerequisites
            </h2>
            <div className="mt-2.5">
              {sectionMap.get('prerequisites') ? (
                <StructuredBlockRenderer blocks={sectionMap.get('prerequisites')!.blocks} />
              ) : (
                <ul className="list-disc space-y-1.5 pl-4 text-xs text-gray-700">
                  {lesson.prerequisites.map((pre) => (
                    <li key={pre}>{pre}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* 4. Fundamental Concepts */}
        <section id="fundamental-concepts" className="card space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#4338CA]">
              4. Fundamental Concepts ({activeLevel})
            </h2>
            <div role="tablist" aria-label="Knowledge level selector" className="flex flex-wrap gap-2">
              {KNOWLEDGE_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={activeLevel === lvl}
                  onClick={() => void handleLevelSwitch(lvl)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                    activeLevel === lvl
                      ? 'border-[#6366F1] bg-[#EEF2FF] text-[#4338CA]'
                      : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {sectionMap.get('fundamental-concepts') ? (
            <StructuredBlockRenderer blocks={sectionMap.get('fundamental-concepts')!.blocks} />
          ) : (
            <>
              <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 text-xs text-gray-900">
                <div className="font-bold text-[#3730A3]">{levelBlock.focusTitle}</div>
                <p className="mt-1 leading-relaxed text-gray-800">{levelBlock.explanation}</p>
                <p className="mt-2 text-gray-700">
                  <span className="font-semibold text-[#3730A3]">Walkthrough:</span> {levelBlock.walkthrough}
                </p>
              </div>
              <MarkdownRenderer content={lesson.conceptExplanation} />
            </>
          )}
        </section>

        {/* 5. Internal Working & 6. Visual Explanation */}
        <section id="internal-working" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">
            5. Internal Working
          </h2>
          <div className="mt-3">
            {sectionMap.get('internal-working') ? (
              <StructuredBlockRenderer blocks={sectionMap.get('internal-working')!.blocks} />
            ) : (
              <MarkdownRenderer content={lesson.internalWorking} />
            )}
          </div>
        </section>

        <section id="visual-explanation" className="card space-y-3 p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
            6. Visual Explanation (Control Flow)
          </h2>
          <MermaidDiagram chart={lesson.mermaidDiagram} />
        </section>

        {/* 7. Operations & Algorithms + 8. Step-by-Step Dry Runs */}
        <section id="operations-and-algorithms" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4338CA]">
            7. Operations &amp; Algorithms
          </h2>
          <p className="mt-2 text-xs text-gray-700">
            <span className="font-semibold text-gray-900">Key Takeaway ({activeLevel}):</span>{' '}
            {levelBlock.keyTakeaway}
          </p>
        </section>

        <section id="step-by-step-dry-runs">
          {dryRunTrace && <DryRunVisualizer trace={dryRunTrace} />}
        </section>

        {/* 9. Language Implementation */}
        <section id="language-implementation" className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700">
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
        <section id="time-complexity" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4338CA]">
            10. Time Complexity
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { label: 'Best Case', ...lesson.complexity.bestTime },
              { label: 'Average Case', ...lesson.complexity.averageTime },
              { label: 'Worst Case', ...lesson.complexity.worstTime },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-700">{item.label}</span>
                  <span className="font-mono font-bold text-[#4338CA]">{item.notation}</span>
                </div>
                <p className="mt-1.5 text-xs text-gray-700">{item.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="space-complexity" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">
            11. Space Complexity
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { label: 'Auxiliary Space', ...lesson.complexity.auxiliarySpace },
              { label: 'Total Space', ...lesson.complexity.totalSpace },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-gray-700">{item.label}</span>
                  <span className="font-mono font-bold text-[#1D4ED8]">{item.notation}</span>
                </div>
                <p className="mt-1.5 text-xs text-gray-700">{item.reasoning}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 12. Optimization, 13. Common Mistakes, 14. Patterns */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <section id="optimization-techniques" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              12. Optimization ({selectedLang})
            </h2>
            <div className="mt-2">
              {sectionMap.get('optimization-techniques') ? (
                <StructuredBlockRenderer blocks={sectionMap.get('optimization-techniques')!.blocks} />
              ) : (
                <ul className="list-disc space-y-1.5 pl-4 text-xs text-gray-700">
                  {lesson.optimizationTechniques.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section id="common-mistakes" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              13. Common Mistakes ({selectedLang})
            </h2>
            <div className="mt-2">
              {sectionMap.get('common-mistakes') ? (
                <StructuredBlockRenderer blocks={sectionMap.get('common-mistakes')!.blocks} />
              ) : (
                <ul className="list-disc space-y-1.5 pl-4 text-xs text-gray-700">
                  {lesson.commonMistakes.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section id="problem-solving-patterns" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
              14. Patterns
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-gray-700">
              {lesson.problemSolvingPatterns.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* 15. Practice Problems */}
        <section id="practice-problems" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1D4ED8]">
            15. Practice Problems
          </h2>
          <div className="mt-4 space-y-3">
            {lesson.practiceProblems.map((prob) => {
              const solved = prob.status === 'completed';
              return (
                <div
                  key={prob.slug}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <a
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-bold text-gray-900 underline decoration-gray-300 hover:text-[#4338CA]"
                    >
                      #{prob.recommendedOrder} {prob.title} ({prob.difficulty}) ↗
                    </a>
                    <p className="mt-1 text-xs text-gray-600">Concept: {prob.relatedConcept}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAttemptProblemSlug(attemptProblemSlug === prob.slug ? null : prob.slug)
                      }
                      className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-semibold text-[#4338CA]"
                    >
                      Log Attempt
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleProblem(prob.slug, !solved)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        solved
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-[#E0E0E0] bg-white text-gray-800'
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
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 text-xs">
              <select
                aria-label="Attempt result"
                value={attemptPassed ? 'passed' : 'failed'}
                onChange={(e) => setAttemptPassed(e.target.value === 'passed')}
                className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-gray-900"
              >
                <option value="passed">Passed</option>
                <option value="failed">Failed Attempt</option>
              </select>
              <input
                type="number"
                aria-label="Minutes spent"
                min={1}
                max={240}
                value={attemptMinutes}
                onChange={(e) => setAttemptMinutes(Number(e.target.value))}
                className="w-16 rounded-lg border border-[#E0E0E0] bg-white px-2 py-1 text-gray-900"
              />
              {!attemptPassed && (
                <select
                  aria-label="Mistake tag"
                  value={attemptMistakeTag}
                  onChange={(e) => setAttemptMistakeTag(e.target.value)}
                  className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-gray-900"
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
                className="button px-3.5 py-1.5 text-xs"
              >
                Save Attempt
              </button>
            </div>
          )}
        </section>

        {/* 16. Knowledge Assessment */}
        <section id="knowledge-assessment" className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4338CA]">
            16. Knowledge Assessment
          </h2>
          <div className="mt-4 space-y-4">
            {lesson.assessment.map((q) => (
              <div key={q.id} className="rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4">
                <p className="text-sm font-semibold text-gray-900">{q.question}</p>
                <div className="mt-2.5 space-y-1.5">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 hover:bg-white"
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
            className="button mt-4 px-4 py-2 text-xs"
          >
            Submit Assessment
          </button>

          {assessmentResult && (
            <div className="mt-4 rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4 text-xs">
              <div className="font-bold text-gray-900">
                Score: {assessmentResult.scorePercent}% (
                {assessmentResult.passed ? 'Passed' : 'Review Recommended'})
              </div>
              <ul className="mt-2 space-y-1 text-gray-700">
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
          <section id="topic-summary" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              17. Topic Summary
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-gray-700">{lesson.topicSummary}</p>
          </section>

          <section id="revision" className="card p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              18. Revision Checklist
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-gray-700">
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
              className="card px-4 py-3 text-xs font-semibold text-gray-800"
            >
              ← {navigation.previous.title}
            </Link>
          ) : (
            <div />
          )}
          {navigation.next ? (
            <Link
              to={`/learn/${topic.slug}/${navigation.next.slug}`}
              className="card px-4 py-3 text-xs font-semibold text-[#4338CA]"
            >
              {navigation.next.title} →
            </Link>
          ) : (
            <Link
              to={`/learn/${topic.slug}`}
              className="card px-4 py-3 text-xs font-semibold text-emerald-700"
            >
              Back to {topic.title} →
            </Link>
          )}
        </footer>
      </main>

      {/* RIGHT: Lesson Progress & AI Tutor Sidebar */}
      <aside className="w-full shrink-0 space-y-5 xl:sticky xl:top-20 xl:h-fit xl:w-80">
        <section className="card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
            Lesson Progress
          </h2>
          <div className="mt-3 flex items-center justify-between text-xs text-gray-700">
            <span>Sections completed</span>
            <span className="font-mono font-bold text-gray-900">
              {completedSections.length}/{universalSections.length} ({progressPercent}%)
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E0E0E0]">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 font-semibold text-[#4338CA]">
              Level: {activeLevel}
            </span>
            <span className="rounded-md border border-[#E0E0E0] bg-[#F5F5F5] px-2 py-0.5 font-semibold text-gray-800">
              Lang: {selectedLang}
            </span>
          </div>
        </section>

        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              AI Tutor ({activeLevel})
            </h2>
            <button
              type="button"
              onClick={() => void handleGenerateAi('default', Boolean(notes))}
              disabled={generatingNotes}
              className="button px-3 py-1.5 text-xs disabled:opacity-50"
            >
              {generatingNotes ? 'Generating...' : notes ? 'Regenerate' : 'Generate Notes'}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {AI_MODES.map((m) => (
              <button
                key={m.mode}
                type="button"
                disabled={generatingNotes}
                onClick={() => void handleGenerateAi(m.mode, true)}
                className="rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] px-2.5 py-1 text-[11px] font-medium text-gray-800 hover:bg-gray-200 disabled:opacity-50"
              >
                {m.label}
              </button>
            ))}
          </div>

          {notesError && (
            <div className="mt-3 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800">
              {notesError}
            </div>
          )}

          {notes ? (
            <div className="mt-4 max-h-[60vh] overflow-y-auto rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] p-4">
              {notes.structuredContent ? (
                <div className="space-y-4">
                  {notes.structuredContent.sections.map((sec) => (
                    <div key={sec.id} className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
                        {sec.order}. {sec.title}
                      </h3>
                      <StructuredBlockRenderer blocks={sec.blocks} dryRunTrace={dryRunTrace} />
                    </div>
                  ))}
                </div>
              ) : (
                <MarkdownRenderer content={notes.markdown} />
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-gray-600">
              Generate {activeLevel}-level personalized study notes in {selectedLang} using your
              learning profile.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
