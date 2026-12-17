import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  CheckCheck,
  Info,
  MessagesSquare,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { cn, relativeTime } from '../../lib/utils';

const iconFor = (type) => {
  const map = {
    success: { icon: CheckCircle2, className: 'bg-emerald-400/15 text-emerald-300' },
    warning: { icon: AlertTriangle, className: 'bg-amber-400/15 text-amber-300' },
    message: { icon: MessagesSquare, className: 'bg-cyan-400/15 text-cyan-300' },
    system: { icon: ShieldCheck, className: 'bg-violet-400/15 text-violet-300' },
    info: { icon: Info, className: 'bg-sky-400/15 text-sky-300' },
  };
  return map[type] || map.info;
};

export default function NotificationBell() {
  const { socket } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    try {
      const { data } = await api.get('/notifications?limit=8');
      setItems(data.data.items);
      setUnread(data.data.unread);
    } catch {
      /* silent — the bell should never break navigation */
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!socket) return undefined;
    const onNew = (notification) => {
      setItems((previous) => [notification, ...previous].slice(0, 8));
      setUnread((value) => value + 1);
      toast(notification.title, { icon: '✦', id: notification._id });
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [socket]);

  const openNotification = async (notification) => {
    setOpen(false);
    if (!notification.read) {
      setItems((previous) =>
        previous.map((item) =>
          item._id === notification._id ? { ...item, read: true } : item,
        ),
      );
      setUnread((value) => Math.max(0, value - 1));
      api.patch(`/notifications/${notification._id}/read`).catch(() => {});
    }
    if (notification.link) navigate(notification.link);
  };

  const markAll = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((previous) => previous.map((item) => ({ ...item, read: true })));
      setUnread(0);
    } catch {
      /* noop */
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          if (!open) load();
        }}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 px-1 text-[10px] font-bold text-white shadow-glow">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              aria-label="Close notifications"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="glass-strong absolute right-0 top-12 z-50 w-[340px] overflow-hidden rounded-2xl sm:w-[380px]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                <p className="text-sm font-semibold text-white">Notifications</p>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAll}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-300 transition hover:text-violet-200"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[390px] overflow-y-auto">
                {items.length === 0 && (
                  <div className="px-5 py-10 text-center">
                    <Bell className="mx-auto h-6 w-6 text-zinc-600" />
                    <p className="mt-3 text-sm text-zinc-400">You are all caught up.</p>
                  </div>
                )}
                {items.map((notification) => {
                  const { icon: Icon, className } = iconFor(notification.type);
                  return (
                    <button
                      type="button"
                      key={notification._id}
                      onClick={() => openNotification(notification)}
                      className={cn(
                        'flex w-full items-start gap-3 border-b border-white/[0.04] px-4 py-3.5 text-left transition hover:bg-white/[0.04]',
                        !notification.read && 'bg-violet-500/[0.06]',
                      )}
                    >
                      <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', className)}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[13px] font-medium text-zinc-100">
                            {notification.title}
                          </span>
                          {!notification.read && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                          )}
                        </span>
                        {notification.message && (
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-zinc-500">
                            {notification.message}
                          </span>
                        )}
                        <span className="mt-1 block text-[10px] uppercase tracking-wider text-zinc-600">
                          {relativeTime(notification.createdAt)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/app/notifications');
                }}
                className="w-full border-t border-white/[0.07] px-4 py-3 text-center text-xs font-medium text-zinc-300 transition hover:bg-white/[0.04] hover:text-white"
              >
                View all notifications
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
