import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkX,
  CalendarCheck,
  CalendarDays,
  CalendarX2,
  Check,
  Clock3,
  Compass,
  MapPin,
  Sparkles,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import Tabs from '../../components/ui/Tabs';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, fmtDay, fmtTime, daysUntil } from '../../lib/utils';

const tabs = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'tickets', label: 'Tickets' },
  { value: 'saved', label: 'Saved for later' },
  { value: 'past', label: 'Past' },
];

function SessionRow({ session, onUnregister, onBookmark, busy, variant = 'registered' }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 sm:flex-row sm:items-center">
      <div className="flex w-[68px] shrink-0 flex-row items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 sm:flex-col sm:items-center sm:gap-0">
        <span className="text-[9px] font-medium uppercase text-zinc-500">
          {fmtDate(session.startTime, 'MMM')}
        </span>
        <span className="text-sm font-semibold text-white">{fmtDate(session.startTime, 'd')}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={session.status} dot />
          <span className="chip text-[10px]">{session.track}</span>
          <span className="text-[10px] text-zinc-500">{session.hall}</span>
        </div>
        <p className="mt-1.5 truncate text-[13px] font-semibold text-white">{session.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-2.5 w-2.5" /> {fmtTime(session.startTime)} – {fmtTime(session.endTime)}
          </span>
          {session.speaker?.name && (
            <span className="inline-flex items-center gap-1 truncate">
              <Users className="h-2.5 w-2.5" /> {session.speaker.name}
            </span>
          )}
          {session.expo?.title && (
            <Link
              to={`/expos/${session.expo.slug}?tab=schedule`}
              className="inline-flex items-center gap-0.5 font-medium text-violet-300 hover:text-violet-200"
            >
              {session.expo.title} <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {variant === 'registered' ? (
          <>
            <span className="hidden items-center gap-1 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.06] px-2.5 py-1.5 text-[10px] font-medium text-emerald-300 sm:inline-flex">
              <Check className="h-3 w-3" /> Seat confirmed
            </span>
            <Button
              size="xs"
              variant="outline"
              loading={busy}
              onClick={() => onUnregister?.(session)}
            >
              <CalendarX2 className="h-3.5 w-3.5" /> Release
            </Button>
          </>
        ) : (
          <>
            <Button
              size="xs"
              variant="secondary"
              onClick={() => onBookmark?.(session)}
              aria-label={`Remove ${session.title} bookmark`}
            >
              <BookmarkX className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="xs"
              loading={busy}
              onClick={() => onUnregister?.(session)}
              icon={CalendarCheck}
            >
              Reserve seat
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Agenda() {
  const [data, setData] = useState({ tickets: [], sessions: [], bookmarks: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [busy, setBusy] = useState('');
  const [cancelling, setCancelling] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get('/sessions/agenda/me')
      .then((response) => setData(response.data.data))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const now = new Date();
  const registered = data.sessions || [];
  const bookmarks = data.bookmarks || [];

  const upcoming = useMemo(
    () =>
      registered
        .filter((session) => new Date(session.endTime) >= now)
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime)),
    [registered], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const past = useMemo(
    () =>
      registered
        .filter((session) => new Date(session.endTime) < now)
        .sort((a, b) => new Date(b.startTime) - new Date(a.startTime)),
    [registered], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const saved = useMemo(
    () => bookmarks.filter((session) => !registered.some((item) => item._id === session._id)),
    [bookmarks, registered],
  );

  const ticketExpoIds = new Set(
    (data.tickets || []).map((ticket) => String(ticket.expo?._id || ticket.expo)),
  );
  const nextTicket = (data.tickets || [])
    .filter((ticket) => ticket.expo?.startDate && new Date(ticket.expo.endDate) >= now)
    .sort((a, b) => new Date(a.expo.startDate) - new Date(b.expo.startDate))[0];

  const unregister = async (session) => {
    setBusy(session._id);
    try {
      await api.delete(`/sessions/${session._id}/register`);
      setData((previous) => ({
        ...previous,
        sessions: previous.sessions.filter((item) => item._id !== session._id),
      }));
      toast.success('Seat released');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const reserve = async (session) => {
    setBusy(session._id);
    try {
      await api.post(`/sessions/${session._id}/register`);
      setData((previous) => ({
        ...previous,
        sessions: [...previous.sessions, session],
        bookmarks: previous.bookmarks.filter((item) => item._id !== session._id),
      }));
      toast.success('Seat confirmed');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const removeBookmark = async (session) => {
    setBusy(session._id);
    try {
      await api.post(`/sessions/${session._id}/bookmark`);
      setData((previous) => ({
        ...previous,
        bookmarks: previous.bookmarks.filter((item) => item._id !== session._id),
      }));
      toast.success('Bookmark removed');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const cancelTicket = async () => {
    if (!cancelling) return;
    setBusy(cancelling._id);
    try {
      await api.delete(`/registrations/${cancelling._id}`);
      setData((previous) => ({
        ...previous,
        tickets: previous.tickets.filter((item) => item._id !== cancelling._id),
      }));
      toast.success('Ticket cancelled');
      setCancelling(null);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const groupedUpcoming = useMemo(() => {
    const groups = new Map();
    upcoming.forEach((session) => {
      const key = fmtDate(session.startTime, 'yyyy-MM-dd');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(session);
    });
    return Array.from(groups.entries());
  }, [upcoming]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My event life"
        title="Your agenda, perfectly in sync."
        description="Tickets, reserved seats and saved sessions in one calm timeline. Everything updates live."
        actions={
          <>
            <Button as={Link} to="/expos" variant="secondary" icon={Compass}>
              Discover expos
            </Button>
            <Button as={Link} to="/app/messages" variant="outline">
              Messages
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Tickets', value: data.tickets.length, icon: Ticket, hint: 'Expos you are attending', tone: 'violet' },
          { label: 'Reserved sessions', value: registered.length, icon: CalendarCheck, hint: `${upcoming.length} still ahead`, tone: 'emerald' },
          { label: 'Saved for later', value: saved.length, icon: Bookmark, hint: 'Bookmarked sessions', tone: 'cyan' },
          {
            label: 'Next session',
            value: upcoming[0] ? fmtTime(upcoming[0].startTime) : '—',
            icon: Clock3,
            hint: upcoming[0]?.title || 'Nothing booked yet',
            tone: 'amber',
          },
        ].map((stat) => (
          <div key={stat.label} className="glass flex items-center gap-3.5 rounded-2xl p-4">
            <span
              className={cn(
                'grid h-10 w-10 place-items-center rounded-xl border bg-gradient-to-br',
                stat.tone === 'violet' && 'border-violet-400/20 from-violet-500/20 to-indigo-500/5 text-violet-300',
                stat.tone === 'emerald' && 'border-emerald-400/20 from-emerald-400/20 to-teal-500/5 text-emerald-300',
                stat.tone === 'cyan' && 'border-cyan-400/20 from-cyan-400/20 to-sky-500/5 text-cyan-300',
                stat.tone === 'amber' && 'border-amber-400/20 from-amber-400/20 to-orange-500/5 text-amber-300',
              )}
            >
              <stat.icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xl font-semibold leading-none text-white">{stat.value}</p>
              <p className="mt-1.5 text-[10px] uppercase tracking-wider text-zinc-500">{stat.label}</p>
              <p className="mt-0.5 truncate text-[10px] text-zinc-600">{stat.hint}</p>
            </div>
          </div>
        ))}
      </div>

      {nextTicket && (
        <div className="glass relative overflow-hidden rounded-2xl border border-violet-400/20 p-5">
          <div className="glow-orb -right-10 -top-12 h-32 w-32 bg-violet-500/25" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300/80">
                  Next up
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">{nextTicket.expo?.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  {daysUntil(nextTicket.expo?.startDate) >= 0
                    ? `In ${daysUntil(nextTicket.expo?.startDate)} day${daysUntil(nextTicket.expo?.startDate) === 1 ? '' : 's'}`
                    : 'Happening now'}{' '}
                  · {fmtDate(nextTicket.expo?.startDate, 'MMM d')} –{' '}
                  {fmtDate(nextTicket.expo?.endDate, 'MMM d')}
                </p>
              </div>
            </div>
            <Button as={Link} to={`/expos/${nextTicket.expo?.slug}`} size="sm">
              Open expo <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      <Tabs value={tab} onChange={setTab} tabs={tabs} />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : (
        <>
          {tab === 'upcoming' && (
            <div className="space-y-6">
              {groupedUpcoming.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Your calendar is wide open"
                  description="Reserve a session from any expo schedule and it lands here with a seat waiting."
                  action={
                    <Button as={Link} to="/expos" icon={Compass}>
                      Browse expos
                    </Button>
                  }
                />
              ) : (
                groupedUpcoming.map(([day, sessions]) => (
                  <div key={day}>
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-[11px] font-bold text-violet-200">
                        {fmtDate(sessions[0].startTime, 'd')}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {fmtDay(sessions[0].startTime)}
                        </h3>
                        <p className="text-[11px] text-zinc-500">
                          {sessions.length} session{sessions.length === 1 ? '' : 's'} booked
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      {sessions.map((session) => (
                        <SessionRow
                          key={session._id}
                          session={session}
                          busy={busy === session._id}
                          onUnregister={unregister}
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}

              {saved.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Saved for later</h3>
                    <button
                      type="button"
                      onClick={() => setTab('saved')}
                      className="text-[11px] font-medium text-violet-300 hover:text-violet-200"
                    >
                      Manage
                    </button>
                  </div>
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {saved.slice(0, 4).map((session) => (
                      <div
                        key={session._id}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300">
                          <Bookmark className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-white">
                            {session.title}
                          </p>
                          <p className="truncate text-[10px] text-zinc-500">
                            {fmtDate(session.startTime, 'MMM d · h:mm a')} · {session.expo?.title}
                          </p>
                        </div>
                        <Button
                          size="xs"
                          variant="secondary"
                          loading={busy === session._id}
                          onClick={() => reserve(session)}
                        >
                          Book
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'tickets' && (
            <div>
              {data.tickets.length === 0 ? (
                <EmptyState
                  icon={Ticket}
                  title="No tickets yet"
                  description="Find an expo you love and grab a free pass. Your ticket appears here instantly."
                  action={
                    <Button as={Link} to="/expos" icon={Compass}>
                      Find an expo
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <AnimatePresence>
                    {data.tickets.map((ticket) => (
                      <motion.div
                        key={ticket._id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        className="glass relative overflow-hidden rounded-2xl"
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-dashed border-white/[0.1] px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10">
                              {ticket.expo?.coverImage ? (
                                <img src={ticket.expo.coverImage} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <div className="dot-pattern h-full w-full bg-violet-600/30" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {ticket.expo?.title}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                                <MapPin className="h-2.5 w-2.5" />
                                {[ticket.expo?.venue?.name, ticket.expo?.venue?.city]
                                  .filter(Boolean)
                                  .join(', ') || 'Venue TBA'}
                              </p>
                            </div>
                          </div>
                          <Badge tone={ticket.status} dot />
                        </div>

                        <div className="grid grid-cols-3 gap-2 px-5 py-4">
                          <div>
                            <p className="text-[9px] uppercase tracking-wider text-zinc-500">Date</p>
                            <p className="mt-1 text-[11px] font-medium text-zinc-200">
                              {fmtDate(ticket.expo?.startDate, 'MMM d')}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-wider text-zinc-500">Type</p>
                            <p className="mt-1 text-[11px] font-medium capitalize text-zinc-200">
                              {ticket.ticketType}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-wider text-zinc-500">Reference</p>
                            <p className="mt-1 font-mono text-[10px] tracking-wider text-zinc-300">
                              {ticket.reference}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 border-t border-white/[0.06] px-5 py-3">
                          <Button
                            as={Link}
                            to={`/expos/${ticket.expo?.slug}`}
                            variant="secondary"
                            size="sm"
                            className="flex-1"
                          >
                            Open expo <ArrowUpRight className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-300 hover:border-red-400/30 hover:bg-red-500/10"
                            onClick={() => setCancelling(ticket)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

          {tab === 'saved' && (
            <div>
              {saved.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="Nothing saved yet"
                  description="Tap the bookmark on any session to keep it here while you decide."
                  action={
                    <Button as={Link} to="/expos" icon={Compass}>
                      Browse schedules
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {saved.map((session) => (
                    <SessionRow
                      key={session._id}
                      session={session}
                      variant="saved"
                      busy={busy === session._id}
                      onUnregister={reserve}
                      onBookmark={removeBookmark}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'past' && (
            <div>
              {past.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No past sessions"
                  description="Sessions you attended will collect here as a record of your expo journey."
                />
              ) : (
                <div className="space-y-2.5 opacity-80">
                  {past.map((session) => (
                    <SessionRow
                      key={session._id}
                      session={session}
                      variant="saved"
                      busy={busy === session._id}
                      onUnregister={unregister}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Modal
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        title="Cancel this ticket?"
        description="Your seat at the expo is released. You can register again while tickets remain."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelling(null)}>
              Keep ticket
            </Button>
            <Button
              variant="danger"
              loading={busy === cancelling?._id}
              onClick={cancelTicket}
            >
              Cancel ticket
            </Button>
          </>
        }
      >
        {cancelling && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-sm font-semibold text-white">{cancelling.expo?.title}</p>
            <p className="mt-1 text-xs text-zinc-500">
              {fmtDate(cancelling.expo?.startDate, 'MMM d')} –{' '}
              {fmtDate(cancelling.expo?.endDate, 'MMM d, yyyy')} · {cancelling.ticketType}
            </p>
            <p className="mt-2 font-mono text-[10px] tracking-wider text-zinc-600">
              {cancelling.reference}
            </p>
          </div>
        )}
      </Modal>

      <p className="text-center text-[10px] text-zinc-600">
        {ticketExpoIds.size} expo{ticketExpoIds.size === 1 ? '' : 's'} in your wallet · times shown in
        your local timezone
      </p>
    </div>
  );
}
