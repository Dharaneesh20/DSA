import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      await login({ email: email.trim(), password });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-12">
      <div className="stack w-full max-w-md p-7 sm:p-8">
        <div className="mb-6">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7C3AED]">
            AUTHENTICATION
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-white">Welcome back</h1>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Sign in to continue your personalized DSA track.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-none border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs font-medium text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="button mt-2 w-full py-2.5 text-xs"
          >
            {submitting ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#71717A]">
          New to DSA Mentor?{' '}
          <Link to="/register" className="font-semibold text-[#4338CA] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
