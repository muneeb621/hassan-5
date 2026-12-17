import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  LayoutGrid,
  ListChecks,
  MapPin,
  MessageSquare,
  Radio,
  Settings2,
  Share2,
  Sparkles,
  Store,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Tabs from '../components/ui/Tabs';
import EmptyState from '../components/ui/EmptyState';
import SessionCard from '../components/SessionCard';
import FloorPlan from '../components/FloorPlan';
import StartConversationModal from '../components/StartConversationModal';
import {
  cn,
  daysUntil,
  fmtDate,
  fmtDay,
  fmtTime,
  money,
  relativeTime,
  toneFor,
} from '../lib/utils';

function StatPill({ icon: Icon, value, label }) {
  return (
    <div className="glass flex items-center gap-3 rounded-xl px-3.5 py-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.05] text-violet-300">
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div>
        <p className="text-sm font-semibold text-white">{value}</p>
        <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

export default function ExpoDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, socket } = useAuth();

  const [detail, setDetail] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [booths, setBooths] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('overview');
  const [busy, setBusy] = useState('');
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [track, setTrack] = useState('All');
  const [exhibitorSearch, setExhibitorSearch] = useState('');
  const [chatTarget, setChatTarget] = useState(null);

  const loadAll = async () => {
    const [detailRes, sessionsRes, boothsRes, exhibitorsRes] = await Promise.all([
      api.get(`/expos/${slug}`),
      api.get(`/sessions/expo/${slug}`),
      api.get(`/booths/expo/${slug}`),
      api.get(`/expos/${slug}/exhibitors`),
    ]);
    setDetail(detailRes.data.data);
    setSessions(sessionsRes.data.data.sessions);
    setBooths(boothsRes.data.data.booths);
    setExhibitors(exhibitorsRes.data.data.exhibitors);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const [detailRes, sessionsRes, boothsRes, exhibitorsRes] = await Promise.all([
          api.get(`/expos/${slug}`),
          api.get(`/sessions/expo/${slug}`),
          api.get(`/booths/expo/${slug}`),
          api.get(`/expos/${slug}/exhibitors`),
        ]);
        if (!active) return;
        setDetail(detailRes.data.data);
        setSessions(sessionsRes.data.data.sessions);
        setBooths(boothsRes.data.data.booths);
        setExhibitors(exhibitorsRes.data.data.exhibitors);
      } catch (requestError) {
        if (active) setError(apiError(requestError));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!socket || !detail?.expo?._id) return undefined;
    const expoId = detail.expo._id;
    socket.emit('join:expo', expoId);

    const refreshBooths = () => {
      api.get(`/booths/expo/${slug}`).then((response) => setBooths(response.data.data.booths)).catch(() => {});
    };
    const refreshSessions = () => {
      api.get(`/sessions/expo/${slug}`).then((response) => setSessions(response.data.data.sessions)).catch(() => {});
    };
    const refreshExhibitors = () => {
      api.get(`/expos/${slug}/exhibitors`).then((response) => setExhibitors(response.data.data.exhibitors)).catch(() => {});
    };

    socket.on('booth:updated', refreshBooths);
    socket.on('schedule:updated', refreshSessions);
    socket.on('application:updated', refreshExhibitors);

    return () => {
      socket.emit('leave:expo', expoId);
      socket.off('booth:updated', refreshBooths);
      socket.off('schedule:updated', refreshSessions);
      socket.off('application:updated', refreshExhibitors);
    };
  }, [socket, detail?.expo?._id, slug]);

  useEffect(() => {
    if (!selectedBooth) return;
    const fresh = booths.find((booth) => booth._id === selectedBooth._id);
    if (fresh) setSelectedBooth(fresh);
  }, [booths]); // eslint-disable-line react-hooks/exhaustive-deps

  const expo = detail?.expo;
  const stats = detail?.stats;
  const myApplication = detail?.myApplication;
  const myRegistration = detail?.myRegistration;

  const tracks = useMemo(
    () => ['All', ...Array.from(new Set(sessions.map((session) => session.track).filter(Boolean)))],
    [sessions],
  );

  const sessionsByDay = useMemo(() => {
    const filtered = track === 'All' ? sessions : sessions.filter((session) => session.track === track);
    const groups = new Map();
    filtered.forEach((session) => {
      const key = fmtDate(session.startTime, 'yyyy-MM-dd');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(session);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [sessions, track]);

  const filteredExhibitors = useMemo(() => {
    const term = exhibitorSearch.trim().toLowerCase();
    if (!term) return exhibitors;
    return exhibitors.filter((exhibitor) =>
      [
        exhibitor.name,
        exhibitor.company?.name,
        exhibitor.company?.category,
        ...(exhibitor.products || []),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [exhibitors, exhibitorSearch]);

  const isManager =
    user && (user.role === 'admin' || String(expo?.organizer?._id) === String(user._id));
  const isPast = ['completed', 'cancelled'].includes(expo?.status);
  const daysToGo = expo ? daysUntil(expo.startDate) : 0;

  const handleRegisterExpo = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/expos/${slug}` } });
      return;
    }
    setBusy('ticket');
    try {
      const { data } = await api.post('/registrations', { expo: expo._id });
      setDetail((previous) => ({ ...previous, myRegistration: data.data.registration }));
      toast.success('Ticket confirmed — added to your agenda.');
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setBusy('');
    }
  };

  const handleCancelTicket = async () => {
    if (!myRegistration) return;
    setBusy('ticket');
    try {
      await api.delete(`/registrations/${myRegistration._id}`);
      setDetail((previous) => ({ ...previous, myRegistration: null }));
      toast.success('Ticket cancelled.');
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setBusy('');
    }
  };

  const patchSession = (sessionId, patch) =>
    setSessions((previous) =>
      previous.map((session) => (session._id === sessionId ? { ...session, ...patch } : session)),
    );

  const handleSessionRegister = async (session) => {
    if (!user) {
      navigate('/login', { state: { from: `/expos/${slug}` } });
      return;
    }
    setBusy(session._id);
    try {
      await api.post(`/sessions/${session._id}/register`);
      patchSession(session._id, {
        isRegistered: true,
        registrationCount: (session.registrationCount || 0) + 1,
      });
      toast.success(`Seat reserved for “${session.title}”.`);
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setBusy('');
    }
  };

  const handleSessionCancel = async (session) => {
    setBusy(session._id);
    try {
      await api.delete(`/sessions/${session._id}/register`);
      patchSession(session._id, {
        isRegistered: false,
        registrationCount: Math.max(0, (session.registrationCount || 1) - 1),
      });
      toast.success('Session registration cancelled.');
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setBusy('');
    }
  };

  const handleBookmark = async (session) => {
    if (!user) {
      navigate('/login', { state: { from: `/expos/${slug}` } });
      return;
    }
    setBusy(`bookmark-${session._id}`);
    try {
      const { data } = await api.post(`/sessions/${session._id}/bookmark`);
      patchSession(session._id, { isBookmarked: data.data.bookmarked });
      toast.success(data.data.bookmarked ? 'Saved to your agenda.' : 'Bookmark removed.');
    } catch (requestError) {
      toast.error(apiError(requestError));
    } finally {
      setBusy('');
    }
  };

  const selectBooth = (booth) => {
    setSelectedBooth(booth);
    api.post(`/booths/${booth._id}/view`).catch(() => {});
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  if (loading) {
    return (
      <div className="section-shell pb-20 pt-28">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton mt-6 h-20 w-3/4" />
        <div className="skeleton mt-4 h-5 w-1/2" />
        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !expo) {
    return (
      <div className="section-shell py-40">
        <EmptyState
          icon={CalendarDays}
          title="We could not find that expo"
          description={error || 'It may have been removed or is still a draft.'}
          action={
            <Button as={Link} to="/expos" variant="secondary">
              <ArrowLeft className="h-4 w-4" /> Back to expos
            </Button>
          }
        />
      </div>
    );
  }

  const primaryAction = () => {
    if (isManager) {
      return (
        <Button as={Link} to={`/app/admin/expos/${expo._id}`} icon={Settings2}>
          Manage this expo
        </Button>
      );
    }
    if (user?.role === 'exhibitor') {
      if (myApplication?.status === 'approved') {
        return (
          <Button as={Link} to="/app/exhibitor/applications" variant="secondary" icon={Store}>
            Booth confirmed{myApplication.booth?.code ? ` · ${myApplication.booth.code}` : ''}
          </Button>
        );
      }
      if (myApplication?.status === 'pending') {
        return (
          <Button as={Link} to="/app/exhibitor/applications" variant="secondary" icon={Clock3}>
            Application under review
          </Button>
        );
      }
      return (
        <Button
          as={Link}
          to={`/app/exhibitor/apply/${expo._id}`}
          icon={Sparkles}
          className={cn(isPast && 'pointer-events-none opacity-50')}
        >
          Apply for a booth
        </Button>
      );
    }
    if (isPast) {
      return (
        <Button variant="secondary" disabled icon={CheckCircle2}>
          This expo has ended
        </Button>
      );
    }
    if (myRegistration) {
      return (
        <Button as={Link} to="/app/agenda" variant="secondary" icon={CalendarCheck}>
          Ticket confirmed
        </Button>
      );
    }
    return (
      <Button onClick={handleRegisterExpo} loading={busy === 'ticket'} icon={Ticket}>
        Get your ticket
      </Button>
    );
  };

  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="relative">
        <div className="relative h-[330px] overflow-hidden sm:h-[400px]">
          {expo.coverImage ? (
            <img
              src={expo.coverImage}
              alt={expo.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="dot-pattern h-full w-full bg-gradient-to-br from-violet-700/40 via-indigo-800/30 to-cyan-600/20" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/65 to-ink-950/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/60 to-transparent" />
          <div className="section-shell relative flex h-full items-start pt-24">
            <Link
              to="/expos"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-ink-950/40 px-3 py-1.5 text-xs text-zinc-300 backdrop-blur transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All expos
            </Link>
          </div>
        </div>

        <div className="section-shell relative -mt-44 sm:-mt-48">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={expo.status} dot />
              <span className="chip">{expo.theme}</span>
              {expo.isFeatured && (
                <span className="chip border-amber-400/25 bg-amber-400/10 text-amber-300">
                  <Sparkles className="h-3 w-3" /> Featured
                </span>
              )}
              {daysToGo > 0 && !isPast && (
                <span className="chip">
                  <Clock3 className="h-3 w-3" /> In {daysToGo} day{daysToGo === 1 ? '' : 's'}
                </span>
              )}
              {daysToGo < 0 && !isPast && <span className="chip">Starts soon</span>}
            </div>

            <h1 className="mt-4 max-w-4xl text-balance font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {expo.title}
            </h1>
            <p className="mt-3 max-w-2xl text-balance text-sm text-zinc-300 sm:text-base">
              {expo.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm text-zinc-400">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-violet-300" />
                {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-violet-300" />
                {[expo.venue?.name, expo.venue?.city].filter(Boolean).join(', ')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-violet-300" />
                {stats?.registrationCount || 0} attending
              </span>
              {expo.website && (
                <a
                  href={expo.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200"
                >
                  Official site <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {primaryAction()}
              <Button variant="secondary" onClick={copyLink} icon={Share2}>
                Share
              </Button>
              {user?.role === 'exhibitor' && myApplication?.status === 'approved' && !isPast && (
                <Button variant="ghost" onClick={handleRegisterExpo} loading={busy === 'ticket'}>
                  <Ticket className="h-4 w-4" /> Attend as visitor
                </Button>
              )}
              {!isManager && user?.role !== 'exhibitor' && myRegistration && !isPast && (
                <Button variant="ghost" onClick={handleCancelTicket} loading={busy === 'ticket'}>
                  Cancel ticket
                </Button>
              )}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <StatPill icon={Users} value={stats?.registrationCount || 0} label="Attending" />
              <StatPill icon={Building2} value={exhibitors.length} label="Exhibitors" />
              <StatPill icon={ListChecks} value={stats?.sessionCount ?? sessions.length} label="Sessions" />
              <StatPill icon={LayoutGrid} value={stats?.available || 0} label="Booths open" />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="section-shell mt-9">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'overview', label: 'Overview' },
            { value: 'schedule', label: 'Schedule', icon: CalendarDays, count: sessions.length },
            { value: 'exhibitors', label: 'Exhibitors', icon: Building2, count: exhibitors.length },
            { value: 'floorplan', label: 'Floor plan', icon: LayoutGrid, count: stats?.total || 0 },
          ]}
        />

        <div className="mt-6">
          {tab === 'overview' && (
            <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
              <div className="space-y-5">
                <div className="glass rounded-2xl p-6 sm:p-7">
                  <h2 className="text-lg font-semibold text-white">About this expo</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-[1.8] text-zinc-400">
                    {expo.description || 'The organizer is still shaping this experience.'}
                  </p>

                  {expo.highlights?.length > 0 && (
                    <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {expo.highlights.map((highlight) => (
                        <div
                          key={highlight}
                          className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-[13px] text-zinc-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          {highlight}
                        </div>
                      ))}
                    </div>
                  )}

                  {expo.tags?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {expo.tags.map((tag) => (
                        <span key={tag} className="chip text-[10px]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="glass rounded-2xl p-6 sm:p-7">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <MapPin className="h-4 w-4 text-violet-300" /> Venue & access
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">Venue</p>
                      <p className="mt-1 text-sm font-medium text-zinc-200">
                        {expo.venue?.name || 'To be announced'}
                      </p>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        {[expo.venue?.address, expo.venue?.city, expo.venue?.country]
                          .filter(Boolean)
                          .join(', ') || 'Location details coming soon'}
                      </p>
                      {expo.venue?.mapUrl && (
                        <a
                          href={expo.venue.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200"
                        >
                          Open in maps <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500">Dates</p>
                      <p className="mt-1 text-sm font-medium text-zinc-200">
                        {fmtDate(expo.startDate, 'EEEE, MMM d')}
                      </p>
                      <p className="text-sm text-zinc-500">
                        through {fmtDate(expo.endDate, 'EEEE, MMM d, yyyy')}
                      </p>
                      <p className="mt-3 text-[11px] uppercase tracking-wider text-zinc-500">
                        Doors
                      </p>
                      <p className="mt-1 text-sm text-zinc-400">
                        Opens {fmtDate(expo.startDate, 'h:mm a')} each day
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <aside className="space-y-5">
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-sm font-semibold text-white">At a glance</h3>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Format</dt>
                      <dd className="text-right text-zinc-200">{expo.category}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Ticket</dt>
                      <dd className="text-right font-medium text-zinc-200">
                        {expo.ticketPrice > 0 ? money(expo.ticketPrice) : 'Free'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Capacity</dt>
                      <dd className="text-right text-zinc-200">{expo.capacity} people</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Booths</dt>
                      <dd className="text-right text-zinc-200">
                        {stats?.allocated || 0}/{stats?.total || 0} allocated
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>Capacity filled</span>
                      <span>
                        {expo.capacity
                          ? Math.min(100, Math.round(((stats?.registrationCount || 0) / expo.capacity) * 100))
                          : 0}
                        %
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400"
                        style={{
                          width: `${Math.min(
                            100,
                            ((stats?.registrationCount || 0) / (expo.capacity || 1)) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="glass rounded-2xl p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    Organized by
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Avatar
                      src={expo.organizer?.avatar}
                      name={expo.organizer?.name}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {expo.organizer?.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {expo.organizer?.title || 'EventSphere organizer'}
                      </p>
                    </div>
                  </div>
                  {user && String(expo.organizer?._id) !== String(user._id) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-4 w-full"
                      icon={MessageSquare}
                      onClick={() => setChatTarget(expo.organizer)}
                    >
                      Message organizer
                    </Button>
                  )}
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.05] p-5">
                  <div className="glow-orb -right-6 -top-8 h-24 w-24 bg-violet-500/30" />
                  <p className="relative text-sm font-semibold text-white">
                    {isPast ? 'Expo archive' : 'Bring your team'}
                  </p>
                  <p className="relative mt-1 text-[13px] leading-relaxed text-zinc-400">
                    {isPast
                      ? 'Explore the exhibitors and sessions from this expo.'
                      : 'Tickets include every keynote, the expo floor and session booking.'}
                  </p>
                  <div className="relative mt-4">{primaryAction()}</div>
                </div>
              </aside>
            </div>
          )}

          {tab === 'schedule' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                  {tracks.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTrack(item)}
                      className={cn(
                        'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition',
                        track === item
                          ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
                          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-zinc-200',
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-zinc-500">
                  {sessions.length} sessions · times shown in local time
                </p>
              </div>

              <div className="mt-6 space-y-8">
                {sessionsByDay.map(([day, daySessions], index) => (
                  <div key={day}>
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-[11px] font-bold text-violet-200">
                        D{index + 1}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {fmtDay(daySessions[0].startTime)}
                        </h3>
                        <p className="text-[11px] text-zinc-500">
                          {daySessions.length} session{daySessions.length === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {daySessions.map((session) => (
                        <SessionCard
                          key={session._id}
                          session={session}
                          busy={busy === session._id}
                          onRegister={isPast ? undefined : handleSessionRegister}
                          onCancel={isPast ? undefined : handleSessionCancel}
                          onBookmark={handleBookmark}
                          showActions={Boolean(user)}
                        />
                      ))}
                    </div>
                  </div>
                ))}

                {sessionsByDay.length === 0 && (
                  <EmptyState
                    icon={CalendarDays}
                    title="Schedule is being finalized"
                    description="Sessions will appear here as soon as the organizer publishes them."
                  />
                )}
              </div>

              {!user && sessions.length > 0 && (
                <div className="glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
                  <p className="text-sm text-zinc-400">
                    Sign in to reserve seats and save sessions to your agenda.
                  </p>
                  <Button as={Link} to="/login" state={{ from: `/expos/${slug}` }} size="sm">
                    Sign in to book
                  </Button>
                </div>
              )}
            </div>
          )}

          {tab === 'exhibitors' && (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative max-w-sm flex-1">
                  <SearchIcon />
                  <input
                    value={exhibitorSearch}
                    onChange={(event) => setExhibitorSearch(event.target.value)}
                    placeholder="Search exhibitors or products…"
                    className="input pl-10"
                    aria-label="Search exhibitors at this expo"
                  />
                </div>
                <p className="text-xs text-zinc-500">{filteredExhibitors.length} companies on the floor</p>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredExhibitors.map((exhibitor) => (
                  <article
                    key={exhibitor._id}
                    className="glass card-hover flex flex-col rounded-2xl p-5"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar
                        src={exhibitor.company?.logo || exhibitor.avatar}
                        name={exhibitor.company?.name || exhibitor.name}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-[15px] font-semibold text-white">
                          {exhibitor.company?.name || exhibitor.name}
                        </h3>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                          {exhibitor.company?.category || exhibitor.category}
                        </p>
                        {exhibitor.booth && (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-violet-400/20 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-300">
                            <Store className="h-2.5 w-2.5" /> {exhibitor.booth.code} · {exhibitor.booth.hall}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 min-h-[36px] text-[13px] leading-relaxed text-zinc-400">
                      {exhibitor.company?.description || exhibitor.bio || 'Meet them on the floor.'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(exhibitor.products || []).slice(0, 3).map((product) => (
                        <span
                          key={product}
                          className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400"
                        >
                          {product}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto flex items-center gap-2 border-t border-white/[0.06] pt-4">
                      <Button
                        as={Link}
                        to={`/exhibitors/${exhibitor._id}`}
                        variant="secondary"
                        size="xs"
                        className="flex-1"
                      >
                        View profile
                      </Button>
                      {user && String(exhibitor._id) !== String(user._id) && (
                        <Button
                          variant="outline"
                          size="xs"
                          icon={MessageSquare}
                          onClick={() => setChatTarget(exhibitor)}
                          aria-label={`Message ${exhibitor.company?.name || exhibitor.name}`}
                        >
                          Chat
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {filteredExhibitors.length === 0 && (
                <EmptyState
                  icon={Building2}
                  title={exhibitors.length ? 'No matching exhibitors' : 'Exhibitor list coming soon'}
                  description={
                    exhibitors.length
                      ? 'Try a different keyword or clear the search.'
                      : 'Approved exhibitors will appear here as the floor fills up.'
                  }
                />
              )}
            </div>
          )}

          {tab === 'floorplan' && (
            <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
              <FloorPlan
                booths={booths}
                selectedId={selectedBooth?._id}
                onSelect={selectBooth}
                title="Expo floor"
              />

              <aside className="space-y-4">
                {selectedBooth ? (
                  <div className="glass rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                          {selectedBooth.hall}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                          Booth {selectedBooth.code}
                        </h3>
                      </div>
                      <Badge tone={selectedBooth.status} dot />
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Size</dt>
                        <dd className="mt-1 capitalize text-zinc-200">{selectedBooth.size}</dd>
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <dt className="text-[10px] uppercase tracking-wider text-zinc-500">Price</dt>
                        <dd className="mt-1 text-zinc-200">
                          {selectedBooth.price ? money(selectedBooth.price) : 'Included'}
                        </dd>
                      </div>
                    </dl>

                    {selectedBooth.description && (
                      <p className="mt-3 text-[13px] leading-relaxed text-zinc-400">
                        {selectedBooth.description}
                      </p>
                    )}

                    {selectedBooth.features?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {selectedBooth.features.map((feature) => (
                          <span key={feature} className="chip text-[10px]">
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}

                    {selectedBooth.exhibitor && (
                      <div className="mt-4 rounded-xl border border-violet-400/15 bg-violet-500/[0.06] p-3">
                        <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                          Exhibiting here
                        </p>
                        <div className="mt-2 flex items-center gap-2.5">
                          <Avatar
                            src={selectedBooth.exhibitor.company?.logo || selectedBooth.exhibitor.avatar}
                            name={selectedBooth.exhibitor.company?.name || selectedBooth.exhibitor.name}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-white">
                              {selectedBooth.exhibitor.company?.name || selectedBooth.exhibitor.name}
                            </p>
                            <p className="truncate text-[10px] text-zinc-500">
                              {selectedBooth.exhibitor.name}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button
                            as={Link}
                            to={`/exhibitors/${selectedBooth.exhibitor._id}`}
                            variant="secondary"
                            size="xs"
                            className="flex-1"
                          >
                            Profile
                          </Button>
                          {user && String(selectedBooth.exhibitor._id) !== String(user._id) && (
                            <Button
                              variant="outline"
                              size="xs"
                              icon={MessageSquare}
                              onClick={() => setChatTarget(selectedBooth.exhibitor)}
                            >
                              Chat
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-5">
                      {!user ? (
                        <Button
                          as={Link}
                          to="/login"
                          state={{ from: `/expos/${slug}` }}
                          className="w-full"
                          icon={Ticket}
                        >
                          Sign in to reserve
                        </Button>
                      ) : user.role === 'exhibitor' ? (
                        String(selectedBooth.exhibitor?._id) === String(user._id) ? (
                          <Button as={Link} to="/app/exhibitor/booth" className="w-full" icon={Store}>
                            Manage your booth
                          </Button>
                        ) : selectedBooth.status === 'available' ? (
                          <Button
                            as={Link}
                            to={`/app/exhibitor/apply/${expo._id}?booth=${selectedBooth._id}`}
                            className="w-full"
                            icon={Sparkles}
                          >
                            Apply with this booth
                          </Button>
                        ) : selectedBooth.status === 'pending' ? (
                          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3.5 py-3 text-center text-xs text-amber-200">
                            This booth is currently on hold.
                          </div>
                        ) : (
                          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-center text-xs text-zinc-500">
                            This booth is already allocated.
                          </div>
                        )
                      ) : isManager ? (
                        <Button
                          as={Link}
                          to={`/app/admin/expos/${expo._id}`}
                          className="w-full"
                          icon={Settings2}
                        >
                          Manage booths
                        </Button>
                      ) : (
                        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-center text-xs text-zinc-500">
                          Booths are reserved by exhibiting companies.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="glass flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl p-6 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-violet-500/10 text-violet-300">
                      <LayoutGrid className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold text-white">Explore the floor</h3>
                    <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-zinc-500">
                      Select any booth to see its hall, size, price and the exhibitor on the stand.
                    </p>
                  </div>
                )}

                <div className="glass rounded-2xl p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    Live occupancy
                  </p>
                  <div className="mt-3 flex items-end justify-between">
                    <p className="font-display text-3xl font-semibold text-white">
                      {stats?.total ? Math.round(((stats.allocated || 0) / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {stats?.allocated || 0} of {stats?.total || 0} booths
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{
                        width: `${stats?.total ? ((stats.allocated || 0) / stats.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="mt-4 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
                      </span>
                      <span className="text-zinc-300">{stats?.available || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> On hold
                      </span>
                      <span className="text-zinc-300">{stats?.pending || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-400" /> Allocated
                      </span>
                      <span className="text-zinc-300">{stats?.allocated || 0}</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>

      <StartConversationModal
        open={Boolean(chatTarget)}
        onClose={() => setChatTarget(null)}
        participant={chatTarget}
        expoId={expo?._id}
        defaultSubject={expo ? `About ${expo.title}` : ''}
        initialMessage={
          expo ? `Hi! I'm following ${expo.title} and would love to learn more.` : ''
        }
      />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
