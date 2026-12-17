import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CheckCircle2,
  Inbox,
  Info,
  MessagesSquare,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, relativeTime } from '../../lib/utils';

const iconFor = {
  success: { icon: CheckCircle2, className: 'bg-emerald-400/15 text-emerald-300' },
  warning: { icon: AlertTriangle, className: 'bg-amber-400/15 text-amber-300' },
  message: { icon: MessagesSquare, className: 'bg-cyan-400/15 text-cyan-300' },
  system: { icon: ShieldCheck, className: 'bg-violet-400/15 text-violet-300' },
  info: { icon: Info, className: 'bg-sky-400/15 text-sky-300' },
};

function groupKey(createdAt) {
  const date = new Date(createdAt);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return fmtDate(createdAt, 'MMMM d, yyyy');
}

export default function Notifications() {
  const { socket } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/notifications?limit=50')
      .then((response) => {
        setItems(response.data.data.items);
        setUnread(response.data.data.unread);
      })
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  useEffect(() => {
    if (!socket) return undefined;
    const onNew = (notification) => {
      setItems((previous) => [notification, ...previous]);
      setUnread((value) => value + 1);
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [socket]);

  const visible = useMemo(
    () => (filter === 'unread' ? items.filter((item) => !item.read) : items),
    [items, filter],
  );

  const grouped = useMemo(() => {
    const groups = new Map();
    visible.forEach((item) => {
      const key = groupKey(item.createdAt);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    return Array.from(groups.entries());
  }, [visible]);

  const markRead = (notification) => {
    if (notification.read) return;
    setItems((previous) =>
      previous.map((item) => (item._id === notification._id ? { ...item, read: true } : item)),
    );
    setUnread((value) => Math.max(0, value - 1));
    api.patch(`/notifications/${notification._id}/read`).catch(() => {});
  };

  const open = (notification) => {
    markRead(notification);
    if (notification.link) navigate(notification.link);
  };

  const markAll = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((previous) => previous.map((item) => ({ ...item, read: true })));
      setUnread(0);
      toast.success('All caught up');
    } catch (error) {
      toast.error(apiError(error));
    }
  };

  const clearAll = async () => {
    setClearing(true);
    try {
      await api.delete('/notifications');
      setItems([]);
      setUnread(0);
      toast.success('Notifications cleared');
      setPaletteOpen(false);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Notifications"
        title="Only what deserves your attention."
        description={`${unread} unread · approvals, messages, booth updates and schedule changes land here in real time.`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={CheckCheck}
              onClick={markAll}
              disabled={!unread}
            >
              Mark all read
            </Button>
            <Button
              variant="outline"
              icon={Trash2}
              onClick={() => setPaletteOpen(true)}
              disabled={!items.length}
              className="text-red-300 hover:border-red-400/30 hover:bg-red-500/10"
            >
              Clear
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.025] p-1 sm:w-fit">
        {[
          { value: 'all', label: 'Everything', count: items.length },
          { value: 'unread', label: 'Unread', count: unread },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition',
              filter === tab.value
                ? 'bg-white/[0.09] text-white'
                : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200',
            )}
          >
            {tab.label}
            <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-500">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={filter === 'unread' ? Inbox : BellOff}
          title={filter === 'unread' ? 'Inbox zero' : 'Nothing here yet'}
          description={
            filter === 'unread'
              ? 'Every notification is read. We will ping you the moment something moves.'
              : 'Approvals, messages and live expo updates will collect here.'
          }
          action={
            filter === 'unread' && items.length > 0 ? (
              <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                View everything
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(([day, rows]) => (
            <div key={day}>
              <div className="mb-2.5 flex items-center gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  {day}
                </p>
                <span className="h-px flex-1 bg-white/[0.06]" />
              </div>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {rows.map((notification) => {
                    const { icon: Icon, className } = iconFor[notification.type] || iconFor.info;
                    return (
                      <motion.article
                        key={notification._id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        className={cn(
                          'glass group relative flex items-start gap-3.5 rounded-2xl p-4 transition',
                          !notification.read && 'border-violet-400/15 bg-violet-500/[0.04]',
                        )}
                      >
                        <span
                          className={cn(
                            'grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/[0.06]',
                            className,
                          )}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.9} />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-[13px] font-semibold text-white">
                              {notification.title}
                            </h2>
                            {!notification.read && (
                              <span className="rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-violet-200">
                                New
                              </span>
                            )}
                            <span className="ml-auto shrink-0 text-[10px] text-zinc-600">
                              {relativeTime(notification.createdAt)}
                            </span>
                          </div>
                          {notification.message && (
                            <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">
                              {notification.message}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {notification.link && (
                              <button
                                type="button"
                                onClick={() => open(notification)}
                                className="text-[10px] font-semibold uppercase tracking-wider text-violet-300 transition hover:text-violet-200"
                              >
                                Open
                              </button>
                            )}
                            {!notification.read && (
                              <button
                                type="button"
                                onClick={() => markRead(notification)}
                                className="inline-flex items-center gap-1 text-[10px] text-zinc-500 transition hover:text-zinc-200"
                              >
                                <Check className="h-3 w-3" /> Mark read
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        title="Clear all notifications?"
        description="This empties your inbox. New activity will still arrive in real time."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPaletteOpen(false)}>
              Keep them
            </Button>
            <Button variant="danger" loading={clearing} onClick={clearAll} icon={Trash2}>
              Clear everything
            </Button>
          </>
        }
      >
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-sm font-semibold text-white">{items.length} notifications</p>
          <p className="mt-1 text-xs text-zinc-500">
            {unread} unread · {items.length - unread} read
          </p>
        </div>
      </Modal>

      <p className="text-center text-[10px] text-zinc-600">
        <ShieldCheck className="mr-1 inline h-3 w-3" />
        Notifications are private to your account
      </p>
    </div>
  );
}
