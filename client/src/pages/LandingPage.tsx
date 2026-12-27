import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  curriculumClient,
  type CurriculumCategoryMeta,
  type TopicCatalogItem,
} from '../api/curriculumClient';
import { MermaidDiagram } from '../components/MermaidDiagram';
import {
  BookOpenIcon,
  Code2Icon,
  ExternalLinkIcon,
  GitHubIcon,
  SparklesIcon,
} from '../components/ui/Icons';
import { ProgressBar, StatusBadge } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';

type PublicTopicItem = Omit<
  TopicCatalogItem,
  'unlocked' | 'completedLessons' | 'completionPercent' | 'solvedProblems'
>;

function toSafeMermaidId(slug: string): string {
  return `t_${slug.replace(/[^a-zA-Z0-9]/g, '_')}`;
}

function buildScopedFlowchart(scopedTopics: PublicTopicItem[]): string {
  if (scopedTopics.length === 0) return '';

  const lines: string[] = [
    'flowchart LR',
    '  classDef available fill:#1a1033,stroke:#7c3aed,stroke-width:2px,color:#f4f4f5;',
    '  classDef planned fill:#111114,stroke:#2e2e36,stroke-width:1px,color:#71717a;',
  ];

  const scopedSlugs = new Set(scopedTopics.map((t) => t.slug));

  for (const topic of scopedTopics.slice(0, 10)) {
    const id = toSafeMermaidId(topic.slug);
    const label = `${topic.title.replace(/"/g, "'")} (${topic.implemented ? `${topic.totalLessons}L` : 'Planned'})`;
    lines.push(`  ${id}["${label}"]:::${topic.implemented ? 'available' : 'planned'}`);
  }

  for (const topic of scopedTopics.slice(0, 10)) {
    const targetId = toSafeMermaidId(topic.slug);
    for (const prereq of topic.prerequisites) {
      if (scopedSlugs.has(prereq)) {
        lines.push(`  ${toSafeMermaidId(prereq)} --> ${targetId}`);
      }
    }
  }

  return lines.join('\n');
}

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState<CurriculumCategoryMeta[]>([]);
  const [topics, setTopics] = useState<PublicTopicItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>('available');
  const [catalogError, setCatalogError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    curriculumClient
      .getPublicCatalog()
      .then((res) => {
        if (!cancelled) {
          setCategories(res.categories);
          setTopics(res.topics);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCatalogError(
            err instanceof Error ? err.message : 'Unable to load curriculum status.',
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableTopics = useMemo(() => topics.filter((t) => t.implemented), [topics]);
  const plannedTopics = useMemo(() => topics.filter((t) => !t.implemented), [topics]);

  const tabTopics = useMemo(() => {
    if (activeTab === 'available') return availableTopics;
    return topics.filter((t) => t.categoryId === activeTab);
  }, [activeTab, availableTopics, topics]);

  const flowchartSource = useMemo(() => buildScopedFlowchart(tabTopics), [tabTopics]);
  const coveragePercent =
    topics.length > 0 ? Math.round((availableTopics.length / topics.length) * 100) : 0;

  return (
    <div className="relative overflow-hidden bg-transparent text-[#F4F4F5]">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Hero Copy */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
              <span className="inline-flex items-center gap-2 text-[#A78BFA]">
                <span className="inline-block h-1.5 w-1.5 bg-[#7C3AED]" />
                ALGORYTHM · OPEN SOURCE
              </span>
              <a
                href="https://github.com/Dharaneesh20"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border border-[#262626] bg-[#111111] px-2 py-0.5 text-[#D4D4D8] transition hover:border-[#7C3AED] hover:text-white"
              >
                <GitHubIcon className="h-3 w-3" />
                <span>github.com/Dharaneesh20</span>
              </a>
              <a
                href="https://github.com/Dharaneesh20/DSA"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border border-[#262626] bg-[#111111] px-2 py-0.5 text-[#A78BFA] transition hover:border-[#7C3AED] hover:text-white"
              >
                <span>Repo: Dharaneesh20/DSA</span>
                <ExternalLinkIcon className="h-2.5 w-2.5" />
              </a>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Master Algorithms.
              <span className="block italic text-[#A78BFA]">Without Generic Noise.</span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              <strong className="text-white">Algorythm</strong> is a locally hosted, adaptive Data
              Structures &amp; Algorithms learning platform. Instead of a stateless chatbot, it
              maintains your evolving Markdown learning profile (<code className="font-mono text-xs text-[#A78BFA]">persona.md</code>),
              adapts lessons to your chosen language (<strong className="text-white">C, C++, Java, C#, Python</strong>),
              and pairs every topic with deterministic step-by-step dry runs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isAuthenticated ? (
                <Link to="/dashboard" className="button px-5 py-2.5 text-xs">
                  Open Command Center →
                </Link>
              ) : (
                <>
                  <Link to="/register" className="button px-5 py-2.5 text-xs">
                    Get Started →
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-none border border-[#2A2A2A] bg-[#121212] px-5 py-2.5 text-xs font-semibold text-[#E4E4E7] transition hover:border-[#444444] hover:text-white"
                  >
                    Sign In
                  </Link>
                </>
              )}
              <a
                href="https://github.com/Dharaneesh20/DSA"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-none border border-[#2A2A2A] bg-[#111111] px-4 py-2.5 text-xs font-semibold text-[#A1A1AA] transition hover:border-[#7C3AED] hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>View Source</span>
              </a>
            </div>
          </div>

          {/* Right Project Architecture & Live Status Card */}
          <div className="card space-y-4 p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A78BFA]">
                PROJECT OVERVIEW
              </span>
              <StatusBadge tone="emerald">LOCAL-FIRST</StatusBadge>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-[#71717A]">
                  Available Modules
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#A78BFA]">
                  {availableTopics.length}
                </div>
              </div>
              <div className="border border-[#222222] bg-[#0D0D0D] p-3">
                <div className="font-mono text-[10px] uppercase text-[#71717A]">
                  Planned Roadmap
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#A1A1AA]">
                  {plannedTopics.length}
                </div>
              </div>
            </div>

            <ProgressBar
              value={coveragePercent}
              label={`Curriculum Coverage (${availableTopics.length}/${topics.length} topics)`}
            />

            <div className="space-y-2 border-t border-[#222222] pt-3 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#71717A]">AI Inference</span>
                <span className="text-white">LM Studio (Local OpenAI API)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">Web Research</span>
                <span className="text-white">Self-Hosted SearXNG</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">Memory &amp; State</span>
                <span className="text-white">MongoDB + persona.md</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#71717A]">Languages</span>
                <span className="text-[#A78BFA]">C · C++ · Java · C# · Python</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Live Curriculum Explorer */}
      <section className="mx-auto max-w-7xl border-t border-[#1C1C1C] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A78BFA]">
              01 · LIVE CURRICULUM EXPLORER
            </div>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Available &amp; Planned Modules
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Wired directly to the backend curriculum registry. Select a category to inspect
              dependencies and module status.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone="indigo">Available ({availableTopics.length})</StatusBadge>
            <StatusBadge tone="neutral">Planned ({plannedTopics.length})</StatusBadge>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-b border-[#1E1E1E] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('available')}
            className={`border px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
              activeTab === 'available'
                ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#A78BFA]'
                : 'border-[#262626] bg-[#111111] text-[#A1A1AA] hover:text-white'
            }`}
          >
            Available Now ({availableTopics.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveTab(cat.id)}
              className={`border px-3 py-1.5 font-mono text-[11px] font-medium transition ${
                activeTab === cat.id
                  ? 'border-[#7C3AED] bg-[#7C3AED]/15 font-semibold text-[#A78BFA]'
                  : 'border-[#262626] bg-[#111111] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {catalogError ? (
          <div className="card mt-4 border-rose-500/40 p-4 text-xs text-rose-300">
            {catalogError}
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {flowchartSource && (
              <MermaidDiagram
                chart={flowchartSource}
                title={
                  activeTab === 'available'
                    ? 'Active Modules Dependency Graph'
                    : `${categories.find((c) => c.id === activeTab)?.title ?? ''} Flowchart`
                }
              />
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tabTopics.map((topic) => (
                <div
                  key={topic.slug}
                  className={`card flex flex-col justify-between p-4 ${
                    topic.implemented ? 'border-[#7C3AED]/45' : 'opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge tone={topic.implemented ? 'emerald' : 'neutral'}>
                        {topic.implemented ? `${topic.totalLessons} Lessons Ready` : 'Planned'}
                      </StatusBadge>
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {topic.difficulty}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-white">{topic.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                      {topic.description}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#1E1E1E] pt-2.5 font-mono text-[10px] text-[#71717A]">
                    <span>
                      {topic.prerequisites.length > 0
                        ? `Prereq: ${topic.prerequisites[0]}`
                        : 'No prerequisites'}
                    </span>
                    {topic.implemented && (
                      <Link
                        to={isAuthenticated ? `/learn/${topic.slug}` : '/login'}
                        className="font-semibold text-[#A78BFA] hover:underline"
                      >
                        Open →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Section 3: How Algorythm Works */}
      <section className="mx-auto max-w-7xl border-t border-[#1C1C1C] px-4 py-12 sm:px-6 lg:px-8">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A78BFA]">
          02 · HOW ALGORYTHM WORKS
        </div>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Built as a Real Engineering Tutor
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: BookOpenIcon,
              title: 'Language-Pure Curriculum',
              desc: 'Select C++ and learn std::string and std::vector cleanly—zero unrelated Java, Python, or C strlen() noise.',
            },
            {
              icon: Code2Icon,
              title: 'Deterministic Dry Runs',
              desc: 'Step through real array, string, and linked-list pointer traces synced with Monaco Editor.',
            },
            {
              icon: SparklesIcon,
              title: 'AI Tutor With Live Timeline',
              desc: 'Local LM Studio streaming with sanitized reasoning stages, SearXNG citations, and MongoDB history.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-5">
                <span className="flex h-8 w-8 items-center justify-center border border-[#7C3AED]/40 bg-[#7C3AED]/15 text-[#A78BFA]">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E1E1E] pt-6 font-mono text-[11px] text-[#71717A]">
          <span>Algorythm · Local-First DSA Learning Platform</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/Dharaneesh20"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#A78BFA]"
            >
              github.com/Dharaneesh20
            </a>
            <a
              href="https://github.com/Dharaneesh20/DSA"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#A78BFA]"
            >
              github.com/Dharaneesh20/DSA ↗
            </a>
          </div>
        </footer>
      </section>
    </div>
  );
}
