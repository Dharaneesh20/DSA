import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-[28rem] w-[58rem] rounded-full bg-gradient-to-tr from-indigo-600/20 via-cyan-500/10 to-emerald-500/10 opacity-70" />
      </div>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            100% Local AI · MongoDB · LM Studio · SearXNG
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Master Data Structures &amp; Algorithms with a{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-cyan-200 to-emerald-200 bg-clip-text text-transparent">
              Personal Local Tutor
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            DSA Mentor is a locally hosted, adaptive learning platform built exclusively for
            algorithms and data structures. It remembers how you learn, tracks your mistakes,
            and tailors explanations to your preferred language—without sending your data to
            external clouds.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400"
              >
                Open Student Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400"
                >
                  Create Student Account
                </Link>
                <Link
                  to="/login"
                  className="glass-surface rounded-xl px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/25 hover:bg-white/10"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Local AI Learning Concept */}
        <section className="mt-20 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="glass-surface rounded-2xl p-6 transition hover:border-white/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              01 · Adaptive Persona
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">
              Evolves With Every Lesson
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Your knowledge level, preferred language, mastered concepts, and recurring mistakes
              are persisted in MongoDB and a human-readable Markdown persona file.
            </p>
          </div>

          <div className="glass-surface rounded-2xl p-6 transition hover:border-white/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              02 · Local-First AI
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">
              Private Inference via LM Studio
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              AI tutoring runs against your local LM Studio server with self-hosted SearXNG
              research, keeping your learning history and code strictly on your machine.
            </p>
          </div>

          <div className="glass-surface rounded-2xl p-6 transition hover:border-white/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              03 · Multi-Language Rigor
            </p>
            <h2 className="mt-2 text-lg font-semibold text-white">
              C, C++, Java, C#, &amp; Python
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Learn algorithms in your chosen language with consistent complexity analysis,
              visual dry runs, and zero fabricated progress or synthetic stats.
            </p>
          </div>
        </section>

        {/* Footer link to Phase 0 */}
        <div className="mt-14 text-center">
          <Link
            to="/status"
            className="text-xs font-medium text-slate-400 underline decoration-slate-700 underline-offset-4 transition hover:text-slate-200"
          >
            Inspect Local Infrastructure &amp; Service Connections →
          </Link>
        </div>
      </main>
    </div>
  );
}
