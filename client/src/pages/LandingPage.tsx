import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative overflow-hidden">
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pt-20 lg:px-8">
        {/* Hero Stack */}
        <section className="stack mx-auto max-w-4xl p-8 text-center sm:p-12">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-1 text-xs font-semibold text-[#4338CA]">
            <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
            100% Local AI · MongoDB · LM Studio · SearXNG
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Master Data Structures &amp; Algorithms with a{' '}
            <span className="text-[#4F46E5]">Personal Local Tutor</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-700 sm:text-lg">
            DSA Mentor is a locally hosted, adaptive learning platform built exclusively for
            algorithms and data structures. It remembers how you learn, tracks your mistakes,
            and tailors explanations to your preferred language—without sending your data to
            external clouds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            {isAuthenticated ? (
              <Link to="/dashboard" className="button text-sm">
                Open Student Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="button text-sm">
                  Create Student Account
                </Link>
                <Link
                  to="/login"
                  className="card px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Local AI Learning Concept */}
        <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4338CA]">
              01 · Adaptive Persona
            </p>
            <h2 className="mt-2 text-lg font-bold text-gray-900">
              Evolves With Every Lesson
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">
              Your knowledge level, preferred language, mastered concepts, and recurring mistakes
              are persisted in MongoDB and a human-readable Markdown persona file.
            </p>
          </div>

          <div className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              02 · Local-First AI
            </p>
            <h2 className="mt-2 text-lg font-bold text-gray-900">
              Private Inference via LM Studio
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">
              AI tutoring runs against your local LM Studio server with self-hosted SearXNG
              research, keeping your learning history and code strictly on your machine.
            </p>
          </div>

          <div className="card p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              03 · Multi-Language Rigor
            </p>
            <h2 className="mt-2 text-lg font-bold text-gray-900">
              C, C++, Java, C#, &amp; Python
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">
              Learn algorithms in your chosen language with consistent complexity analysis,
              visual dry runs, and zero fabricated progress or synthetic stats.
            </p>
          </div>
        </section>

        <div className="mt-12 text-center">
          <Link
            to="/status"
            className="text-xs font-semibold text-gray-700 underline decoration-gray-400 underline-offset-4 transition hover:text-[#4338CA]"
          >
            Inspect Local Infrastructure &amp; Service Connections →
          </Link>
        </div>
      </main>
    </div>
  );
}
