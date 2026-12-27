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

  const navLinkClass = (active: boolean) =>
    `rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-[#EEF2FF] text-[#4338CA] ring-1 ring-[#C7D2FE]'
        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E0E0E0] bg-white/95 shadow-[var(--elevation-1)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 transition hover:opacity-90">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-xs font-bold tracking-wider text-white shadow-[2px_2px_0_#C7D2FE]">
              DM
            </span>
            <span className="text-sm font-bold tracking-tight text-gray-900">
              DSA Mentor
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 sm:flex">
            {isAuthenticated && (
              <>
                <Link to="/dashboard" className={navLinkClass(isActive('/dashboard'))}>
                  Dashboard
                </Link>
                <Link
                  to="/learn"
                  className={navLinkClass(location.pathname.startsWith('/learn'))}
                >
                  Curriculum
                </Link>
                <Link to="/practice" className={navLinkClass(isActive('/practice'))}>
                  Practice
                </Link>
                <Link to="/playground" className={navLinkClass(isActive('/playground'))}>
                  Playground
                </Link>
                <Link to="/profile" className={navLinkClass(isActive('/profile'))}>
                  Profile
                </Link>
                <Link to="/tutor" className={navLinkClass(isActive('/tutor'))}>
                  AI Tutor
                </Link>
              </>
            )}
            <Link to="/status" className={navLinkClass(isActive('/status'))}>
              System Status
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <span className="hidden text-xs text-gray-600 md:inline">
                Signed in as <span className="font-semibold text-gray-900">{user?.username}</span>
              </span>
              <Link
                to="/dashboard"
                className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 shadow-[2px_2px_0_#E0E0E0] transition hover:bg-gray-50 sm:hidden"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-[2px_2px_0_#E0E0E0] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="button px-3.5 py-1.5 text-xs"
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
