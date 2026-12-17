import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LayoutDashboard, LogOut, Settings, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import { roleLabel } from '../../lib/utils';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    setOpen(false);
    toast.success('Signed out. See you soon!');
    navigate('/');
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] py-1 pl-1 pr-2.5 transition hover:border-white/20 hover:bg-white/[0.06]"
        aria-label="Open account menu"
        aria-expanded={open}
      >
        <Avatar src={user.avatar} name={user.name} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[120px] truncate text-xs font-semibold text-zinc-100">
            {user.name}
          </span>
          <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
            {roleLabel(user.role)}
          </span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 cursor-default"
              aria-label="Close account menu"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="glass-strong absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl"
            >
              <div className="border-b border-white/[0.07] px-4 py-3.5">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-xs text-zinc-500">{user.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  to="/app/dashboard"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                {user.role === 'exhibitor' && (
                  <Link
                    to={`/exhibitors/${user._id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <UserRound className="h-4 w-4" /> Public profile
                  </Link>
                )}
                <Link
                  to="/app/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Settings className="h-4 w-4" /> Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-300 transition hover:bg-red-500/10"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
