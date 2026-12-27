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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="stack w-full max-w-xl p-7 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Create your learning profile
          </h1>
          <p className="mt-1.5 text-sm text-gray-600">
            Personalize your starting DSA level and programming language. You can update these
            anytime from your dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-username" className="block text-xs font-semibold text-gray-800">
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
                className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-[var(--elevation-1)]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-gray-800">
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
                className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-[var(--elevation-1)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-gray-800">
              Password <span className="font-normal text-gray-500">(minimum 8 characters)</span>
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
              className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-[var(--elevation-1)]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-gray-800">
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
                    className={`rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-[#6366F1] bg-[#EEF2FF] text-gray-900 shadow-[3px_3px_0_#C7D2FE]'
                        : 'border-[#E0E0E0] bg-white text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{level}</div>
                    <div className="mt-1 text-[11px] leading-snug text-gray-600">
                      {LEVEL_HINTS[level]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-gray-800">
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
                    className={`rounded-xl border px-4 py-2 font-mono text-xs font-semibold transition ${
                      selected
                        ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#1D4ED8] shadow-[3px_3px_0_#BFDBFE]'
                        : 'border-[#E0E0E0] bg-white text-gray-800 hover:bg-gray-50'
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
            className="button w-full text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Creating account...' : 'Create account & enter dashboard'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#4338CA] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
