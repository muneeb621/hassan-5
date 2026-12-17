import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Sparkles, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../ui/Logo';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const links = [
  { to: '/expos', label: 'Expos' },
  { to: '/exhibitors', label: 'Exhibitors' },
  { to: '/#why', label: 'Why EventSphere' },
];

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition duration-300',
        scrolled || open
          ? 'border-b border-white/[0.07] bg-ink-950/75 backdrop-blur-2xl'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="section-shell flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Button as={Link} to="/app/dashboard" variant="secondary" size="sm">
                Dashboard
              </Button>
              <Link
                to="/app/dashboard"
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 transition hover:border-white/20"
              >
                <Avatar src={user.avatar} name={user.name} size="xs" />
                <span className="text-xs font-medium text-zinc-200">
                  {user.name.split(' ')[0]}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-zinc-300 transition hover:text-white"
              >
                Sign in
              </Link>
              <Button as={Link} to="/register" size="sm" icon={Sparkles}>
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/[0.06] bg-ink-950/95 md:hidden"
          >
            <div className="section-shell flex flex-col gap-1 py-4">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-xl px-3 py-3 text-sm text-zinc-300 transition hover:bg-white/[0.05] hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-white/[0.06] pt-4">
                {user ? (
                  <Button as={Link} to="/app/dashboard" icon={ArrowUpRight}>
                    Open dashboard
                  </Button>
                ) : (
                  <>
                    <Button as={Link} to="/login" variant="secondary">
                      Sign in
                    </Button>
                    <Button as={Link} to="/register" icon={Sparkles}>
                      Create your account
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
