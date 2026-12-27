import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060913]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 transition hover:opacity-90">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500/30 to-cyan-500/20 text-xs font-bold tracking-wider text-indigo-200 ring-1 ring-indigo-400/30">
              DM
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-100">
              DSA Mentor
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {isAuthenticated && (
              <>
                <Link
                  to="/dashboard"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive('/dashboard')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/learn"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    location.pathname.startsWith('/learn')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  Curriculum
                </Link>
                <Link
                  to="/practice"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive('/practice')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  Practice
                </Link>
                <Link
                  to="/playground"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive('/playground')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  Playground
                </Link>
                <Link
                  to="/profile"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive('/profile')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  Profile
                </Link>
                <Link
                  to="/tutor"
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isActive('/tutor')
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  AI Tutor
                </Link>
              </>
            )}
            <Link
              to="/status"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isActive('/status')
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              System Status
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <span className="hidden text-xs text-slate-400 md:inline">
                Signed in as <span className="font-medium text-slate-200">{user?.username}</span>
              </span>
              <Link
                to="/dashboard"
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 sm:hidden"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-400"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
