import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  KNOWLEDGE_LEVELS,
  PROGRAMMING_LANGUAGES,
  type KnowledgeLevel,
  type ProgrammingLanguage,
} from '../types/auth';

const LEVEL_HINTS: Record<KnowledgeLevel, string> = {
  Beginner: 'New to data structures & complexity analysis',
  Intermediate: 'Comfortable with arrays, hash maps, and recursion',
  Experienced: 'Practicing graphs, DP, and optimization patterns',
};

export function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel>('Beginner');
  const [preferredLanguage, setPreferredLanguage] = useState<ProgrammingLanguage>('Python');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        knowledgeLevel,
        preferredLanguage,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-12">
      <div className="stack w-full max-w-xl p-7 sm:p-8">
        <div className="mb-6">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7C3AED]">
            ONBOARDING
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-white">
            Create your learning profile
          </h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Personalize your starting DSA level and programming language. You can update these
            anytime from your Command Center.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-none border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs font-medium text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-username" className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Username
              </label>
              <input
                id="reg-username"
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="alex_dev"
                className="mt-1.5 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Password <span className="font-normal text-[#71717A]">(minimum 8 characters)</span>
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1.5 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
            />
          </div>

          <div>
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Initial DSA knowledge level
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {KNOWLEDGE_LEVELS.map((level) => {
                const selected = knowledgeLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setKnowledgeLevel(level)}
                    className={`rounded-none border p-3 text-left transition ${
                      selected
                        ? 'border-[#7C3AED] bg-[#7C3AED]/12 text-white'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#D4D4D8] hover:border-[#3A3A3A]'
                    }`}
                  >
                    <div className="text-xs font-bold">{level}</div>
                    <div className="mt-1 text-[11px] leading-snug text-[#71717A]">
                      {LEVEL_HINTS[level]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Preferred programming language
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROGRAMMING_LANGUAGES.map((lang) => {
                const selected = preferredLanguage === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setPreferredLanguage(lang)}
                    className={`rounded-none border px-4 py-2 font-mono text-xs font-semibold transition ${
                      selected
                        ? 'border-[#7C3AED] bg-[#7C3AED]/12 text-[#A78BFA]'
                        : 'border-[#262626] bg-[#0B0B0B] text-[#D4D4D8] hover:border-[#3A3A3A]'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="button w-full py-2.5 text-xs"
          >
            {submitting ? 'Creating account...' : 'Create account & enter Command Center →'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#71717A]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#A78BFA] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
