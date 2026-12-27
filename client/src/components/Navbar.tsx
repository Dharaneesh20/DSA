import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ActivityIcon,
  BookOpenIcon,
  Code2Icon,
  GitHubIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  SparklesIcon,
  TerminalIcon,
  UserIcon,
  XIcon,
} from './ui/Icons';

export function AppShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, preferences, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    navigate('/');
  }

  const isActive = (path: string) => location.pathname === path;
  const isPublicRoute =
    !isAuthenticated ||
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  const mainNavItems = [
    { to: '/dashboard', label: 'Dashboard', active: isActive('/dashboard'), icon: LayoutDashboardIcon },
    { to: '/learn', label: 'Curriculum', active: location.pathname.startsWith('/learn'), icon: BookOpenIcon },
    { to: '/practice', label: 'Practice', active: isActive('/practice'), icon: Code2Icon },
    { to: '/playground', label: 'Playground', active: isActive('/playground'), icon: TerminalIcon },
    { to: '/tutor', label: 'AI Tutor', active: isActive('/tutor'), icon: SparklesIcon },
    { to: '/status', label: 'System Status', active: isActive('/status'), icon: ActivityIcon },
  ];

  // Public Top Bar (FixForward Image 1 & 2 style)
  if (isPublicRoute) {
    return (
      <div className="min-h-screen bg-transparent text-[#F4F4F5]">
        <header className="sticky top-0 z-40 border-b border-[#1E1E1E] bg-[#0B0B0B]/80 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link to="/" className="flex items-center gap-2.5 transition hover:opacity-90">
              <span className="flex h-7 w-7 items-center justify-center rounded-none bg-[#7C3AED] text-white">
                <TerminalIcon className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-bold tracking-tight text-white">Algorythm</span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A] sm:inline">
                LOCAL AI ENGINE
              </span>
            </Link>

            <div className="hidden items-center gap-5 font-mono text-[11px] text-[#71717A] md:flex">
              <a
                href="https://github.com/Dharaneesh20"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#A1A1AA] transition hover:text-[#A78BFA]"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>Dharaneesh20</span>
              </a>
              <a
                href="https://github.com/Dharaneesh20/DSA"
                target="_blank"
                rel="noreferrer"
                className="text-[#A1A1AA] transition hover:text-[#A78BFA]"
              >
                Dharaneesh20/DSA ↗
              </a>
              <Link to="/status" className="text-[#A1A1AA] transition hover:text-white">
                SYSTEM STATUS
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" className="button px-3.5 py-1.5 text-xs">
                  Command Center →
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-none border border-[#262626] bg-[#121212] px-3 py-1.5 text-xs font-medium text-[#D4D4D8] transition hover:border-[#3A3A3A] hover:text-white"
                  >
                    Sign in
                  </Link>
                  <Link to="/register" className="button px-3.5 py-1.5 text-xs">
                    Get Started →
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
        {children}
      </div>
    );
  }

  // Authenticated Command Center Sidebar Layout (FixForward Image 3 style)
  return (
    <div className="flex min-h-screen bg-transparent text-[#F4F4F5]">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between border-r border-[#1F1F1F] bg-[#0A0A0A]/80 backdrop-blur-md lg:flex">
        <div>
          <div className="flex items-center gap-2.5 border-b border-[#1A1A1A] px-4 py-4">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-none bg-[#7C3AED] text-white">
                <TerminalIcon className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="text-sm font-bold leading-none text-white">Algorythm</div>
                <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#71717A]">
                  ADAPTIVE ENGINE
                </div>
              </div>
            </Link>
          </div>

          <div className="border-b border-[#1A1A1A] px-4 py-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-none bg-emerald-400" />
              <span className="truncate">{user?.username}</span>
            </div>
            <div className="mt-0.5 truncate font-mono text-[10px] text-[#71717A]">
              {preferences?.preferredLanguage ?? 'Python'} // {preferences?.knowledgeLevel ?? 'Beginner'}
            </div>
          </div>

          <div className="px-3 pt-4">
            <div className="px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52525B]">
              Navigation
            </div>
            <nav aria-label="Main navigation" className="mt-2 space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2.5 rounded-none px-2.5 py-2 text-xs font-medium transition ${
                      item.active
                        ? 'border-l-2 border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                        : 'text-[#A1A1AA] hover:bg-[#141414] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="space-y-1 border-t border-[#1A1A1A] p-3">
          <Link
            to="/profile"
            className={`flex items-center gap-2.5 rounded-none px-2.5 py-2 text-xs font-medium transition ${
              isActive('/profile')
                ? 'border-l-2 border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                : 'text-[#A1A1AA] hover:bg-[#141414] hover:text-white'
            }`}
          >
            <UserIcon className="h-4 w-4" />
            <span>Profile</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2.5 rounded-none px-2.5 py-2 text-left text-xs font-medium text-[#A1A1AA] transition hover:bg-rose-950/30 hover:text-rose-400"
          >
            <LogOutIcon className="h-4 w-4" />
            <span>Disconnect</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column + Mobile Top Bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-[#1F1F1F] bg-[#0A0A0A]/95 px-4 backdrop-blur-sm lg:hidden">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-none bg-[#7C3AED] text-white">
              <TerminalIcon className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-bold text-white">Algorythm</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-none border border-[#262626] bg-[#141414] text-[#D4D4D8]"
          >
            {mobileOpen ? <XIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-[#1F1F1F] bg-[#0A0A0A] px-4 py-3 lg:hidden">
            <nav aria-label="Mobile navigation" className="space-y-1">
              {[
                ...mainNavItems,
                { to: '/profile', label: 'Profile', active: isActive('/profile'), icon: UserIcon },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-none px-2.5 py-2 text-xs font-medium ${
                      item.active
                        ? 'bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                        : 'text-[#A1A1AA]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-2.5 rounded-none px-2.5 py-2 text-left text-xs font-medium text-rose-400"
              >
                <LogOutIcon className="h-4 w-4" />
                <span>Disconnect</span>
              </button>
            </nav>
          </div>
        )}

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

export { AppShell as Navbar };
