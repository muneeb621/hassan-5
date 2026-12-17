import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  MessagesSquare,
  Menu,
  Search,
  Settings,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';
import ScrollToTop from './ScrollToTop';
import { useAuth } from '../../context/AuthContext';
import { cn, roleLabel } from '../../lib/utils';

const navByRole = {
  admin: [
    { group: 'Workspace', items: [
      { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/app/admin/expos', label: 'Expo studio', icon: Sparkles },
      { to: '/app/admin/applications', label: 'Applications', icon: ClipboardList },
      { to: '/app/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/app/admin/users', label: 'People', icon: Users },
      { to: '/app/admin/feedback', label: 'Feedback', icon: MessagesSquare },
    ] },
  ],
  organizer: [
    { group: 'Workspace', items: [
      { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/app/admin/expos', label: 'Expo studio', icon: Sparkles },
      { to: '/app/admin/applications', label: 'Applications', icon: ClipboardList },
      { to: '/app/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/app/admin/feedback', label: 'Feedback', icon: MessagesSquare },
    ] },
  ],
  exhibitor: [
    { group: 'Exhibitor space', items: [
      { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/app/exhibitor/applications', label: 'My applications', icon: FileText },
      { to: '/app/exhibitor/booth', label: 'My booth', icon: Store },
    ] },
    { group: 'Event life', items: [
      { to: '/app/agenda', label: 'My agenda', icon: CalendarDays },
      { to: '/app/messages', label: 'Messages', icon: MessagesSquare },
    ] },
  ],
  attendee: [
    { group: 'My event life', items: [
      { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/app/agenda', label: 'My agenda', icon: CalendarDays },
      { to: '/app/messages', label: 'Messages', icon: MessagesSquare },
    ] },
  ],
};

const accountNav = [
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/support', label: 'Support & feedback', icon: LifeBuoy },
];

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const groups = navByRole[user?.role] || navByRole.attendee;

  const isActive = (to) => pathname === to || pathname.startsWith(`${to}/`);

  const handleLogout = () => {
    logout();
    onNavigate?.();
    navigate('/');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] shrink-0 items-center border-b border-white/[0.07] px-5">
        <Logo />
      </div>

      <div className="p-3.5">
        <div className="glass flex items-center gap-3 rounded-2xl p-3">
          <Avatar src={user?.avatar} name={user?.name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              {roleLabel(user?.role)} {user?.company?.name ? `· ${user.company.name}` : ''}
            </p>
          </div>
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.8)]" />
        </div>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard navigation">
        {groups.map((group) => (
          <div key={group.group} className="mb-2">
            <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
              {group.group}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition',
                    isActive(to)
                      ? 'border border-violet-400/20 bg-gradient-to-r from-violet-500/20 via-violet-500/[0.07] to-transparent text-white shadow-[inset_0_1px_0_rgba(255,255,255,.06)]'
                      : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
                  )}
                >
                  <Icon
                    className={cn(
                      'h-[17px] w-[17px] transition',
                      isActive(to) ? 'text-violet-300' : 'text-zinc-500 group-hover:text-zinc-300',
                    )}
                    strokeWidth={1.8}
                  />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ))}

        <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
          Account
        </p>
        <div className="space-y-0.5">
          {accountNav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={onNavigate}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition',
                isActive(to) || (to === '/app/messages' && pathname.startsWith('/app/messages'))
                  ? 'border border-violet-400/20 bg-gradient-to-r from-violet-500/20 via-violet-500/[0.07] to-transparent text-white'
                  : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
              )}
            >
              <Icon className="h-[17px] w-[17px] text-zinc-500" strokeWidth={1.8} />
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.07] p-3">
        <div className="relative mb-3 overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/15 via-indigo-500/[0.06] to-cyan-400/[0.04] p-3.5">
          <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-violet-500/30 blur-2xl" />
          <p className="relative text-[12px] font-semibold text-white">Need a hand?</p>
          <p className="relative mt-1 text-[11px] leading-relaxed text-zinc-400">
            Our event team replies within the hour, live.
          </p>
          <Link
            to="/app/support"
            onClick={onNavigate}
            className="relative mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
          >
            Talk to us <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] text-zinc-500 transition hover:bg-white/[0.04] hover:text-zinc-200"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View public site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-0.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12px] text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <span className="grid h-4 w-4 place-items-center rounded border border-current text-[8px]">↩</span>
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, socket } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!socket) {
      setConnected(false);
      return undefined;
    }
    setConnected(Boolean(socket.connected));
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    navigate(`/expos?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="min-h-screen">
      <ScrollToTop />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] border-r border-white/[0.07] bg-ink-900/70 backdrop-blur-2xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="fixed inset-y-0 left-0 z-[60] w-[290px] border-r border-white/[0.08] bg-ink-900/95 backdrop-blur-2xl lg:hidden"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-ink-950/70 backdrop-blur-2xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-300 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>

            <form onSubmit={submitSearch} className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search expos, cities, themes…"
                aria-label="Search expos"
                className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-16 text-[13px] text-zinc-200 placeholder:text-zinc-600 transition focus:border-violet-400/40 focus:bg-white/[0.05] focus:outline-none focus:ring-2 focus:ring-violet-500/15"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-zinc-500">
                ↵
              </kbd>
            </form>

            <div className="ml-auto flex items-center gap-2.5">
              <span
                className={cn(
                  'hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider sm:inline-flex',
                  connected
                    ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300'
                    : 'border-white/10 bg-white/[0.03] text-zinc-500',
                )}
                title={connected ? 'Realtime updates connected' : 'Reconnecting…'}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    connected ? 'animate-pulse bg-emerald-400' : 'bg-zinc-500',
                  )}
                />
                {connected ? 'Live' : 'Offline'}
              </span>
              <NotificationBell />
              <span className="hidden h-7 w-px bg-white/10 sm:block" />
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="relative">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-aurora-glow opacity-40" />
          <div className="relative mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div key={location.pathname} className="animate-[fadeIn_.35s_ease]">
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <span className="sr-only">{roleLabel(user?.role)} workspace</span>
    </div>
  );
}
