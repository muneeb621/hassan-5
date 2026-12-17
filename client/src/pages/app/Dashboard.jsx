import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bookmark,
  Building2,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  Clock3,
  Compass,
  LayoutGrid,
  MapPin,
  MessageSquare,
  Plus,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonCard, SkeletonRows } from '../../components/ui/Skeleton';
import { TrendChart } from '../../components/Charts';
import ExpoCard from '../../components/ExpoCard';
import {
  cn,
  compactNumber,
  daysUntil,
  fmtDate,
  fmtDateTime,
  fmtTime,
  money,
  relativeTime,
} from '../../lib/utils';

const today = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date());

const greetingFor = (user) => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return `${greeting}, ${user.name.split(' ')[0]}.`;
};

function SectionCard({ title, description, action, children, className }) {
  return (
    <div className={cn('glass rounded-2xl', className)}>
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-[11px] text-zinc-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ------------------------------- Manager ------------------------------- */

function ManagerDashboard({ user }) {
  const [data, setData] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/applications?status=pending&limit=5'),
    ])
      .then(([overviewRes, appsRes]) => {
        if (!active) return;
        setData(overviewRes.data.data);
        setApplications(appsRes.data.data.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totals = data?.totals;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${today} · ${isAdmin ? 'Platform control' : 'Organizer studio'}`}
        title={greetingFor(user)}
        description="Here is the pulse of your expos, exhibitors and applications."
        actions={
          <>
            <Button as={Link} to="/app/admin/applications" variant="secondary" icon={ClipboardList}>
              Review applications
            </Button>
            <Button as={Link} to="/app/admin/expos" icon={Plus}>
              New expo
            </Button>
          </>
        }
      />

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-[124px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Registrations"
            value={compactNumber(totals?.registrations || 0)}
            icon={Ticket}
            hint={`${totals?.attendees || 0} attendee accounts`}
            accent="violet"
          />
          <StatCard
            label="Booth occupancy"
            value={`${totals?.occupancyRate || 0}%`}
            icon={LayoutGrid}
            hint={`${totals?.allocatedBooths || 0}/${totals?.booths || 0} allocated`}
            accent="cyan"
          />
          <StatCard
            label="Pending applications"
            value={totals?.pendingApplications || 0}
            icon={ClipboardList}
            hint={`${totals?.approvedApplications || 0} approved overall`}
            accent="amber"
          />
          <StatCard
            label="Booth revenue"
            value={money(totals?.boothRevenue || 0)}
            icon={TrendingUp}
            hint={`${totals?.avgBoothViews || 0} avg booth views`}
            accent="emerald"
          />
        </motion.div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Registrations & applications"
          description="Rolling 14-day pulse across your expos"
          action={
            <Button as={Link} to="/app/admin/analytics" variant="ghost" size="xs">
              Analytics <ArrowUpRight className="h-3 w-3" />
            </Button>
          }
        >
          {loading ? (
            <div className="skeleton h-[260px] w-full rounded-xl" />
          ) : (
            <TrendChart data={data?.registrationsTrend || []} />
          )}
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-4 text-center">
            <div>
              <p className="text-lg font-semibold text-white">{totals?.liveExpos || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Live expos</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-white">{totals?.upcomingExpos || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Upcoming</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-white">{totals?.sessions || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Sessions</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Expo occupancy"
          description="Where your floor stands today"
          action={
            <Button as={Link} to="/app/admin/expos" variant="ghost" size="xs">
              Manage
            </Button>
          }
        >
          {loading ? (
            <SkeletonRows rows={4} className="border-0 bg-transparent p-0" />
          ) : (data?.expoPerformance || []).length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">No expos yet.</p>
          ) : (
            <div className="space-y-3.5">
              {data.expoPerformance.slice(0, 5).map((expo) => (
                <Link
                  key={expo._id}
                  to={`/app/admin/expos/${expo._id}`}
                  className="block rounded-xl border border-transparent p-2 transition hover:border-white/10 hover:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-medium text-zinc-100">{expo.title}</p>
                    <Badge tone={expo.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={expo.occupancy} className="flex-1" />
                    <span className="w-9 text-right text-[10px] text-zinc-500">{expo.occupancy}%</span>
                  </div>
                  <p className="mt-1 text-[10px] text-zinc-600">
                    {expo.registrations} going · {expo.allocatedBooths}/{expo.booths} booths
                  </p>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard
          title="Awaiting your decision"
          description="Newest exhibitor applications"
          action={
            <Button as={Link} to="/app/admin/applications" variant="ghost" size="xs">
              Open inbox
            </Button>
          }
        >
          {loading ? (
            <SkeletonRows rows={3} className="border-0 bg-transparent p-0" />
          ) : applications.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <CalendarCheck className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm text-zinc-400">Inbox zero. Every application is handled.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {applications.map((application) => (
                <Link
                  key={application._id}
                  to={`/app/admin/expos/${application.expo?._id}?tab=applications`}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <Avatar
                    src={application.exhibitor?.avatar}
                    name={application.companyName}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-white">
                      {application.companyName}
                    </p>
                    <p className="truncate text-[10px] text-zinc-500">{application.expo?.title}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-zinc-600">
                    {relativeTime(application.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Most in-demand sessions"
          description="Ranked by live registrations"
          action={
            <Button as={Link} to="/app/admin/analytics" variant="ghost" size="xs">
              See demand
            </Button>
          }
        >
          {loading ? (
            <SkeletonRows rows={3} className="border-0 bg-transparent p-0" />
          ) : (data?.topSessions || []).length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">No sessions yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topSessions.slice(0, 5).map((session, index) => (
                <div key={session._id} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-[11px] font-bold text-zinc-400">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-zinc-100">{session.title}</p>
                    <p className="truncate text-[10px] text-zinc-500">
                      {session.track} · {session.expoTitle}
                    </p>
                  </div>
                  <div className="w-20 shrink-0">
                    <ProgressBar
                      value={session.capacity ? (session.registrationCount / session.capacity) * 100 : 0}
                    />
                    <p className="mt-1 text-right text-[10px] text-zinc-500">
                      {session.registrationCount}/{session.capacity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

/* ------------------------------ Exhibitor ------------------------------ */

function ExhibitorDashboard({ user }) {
  const [applications, setApplications] = useState([]);
  const [booths, setBooths] = useState([]);
  const [agenda, setAgenda] = useState({ sessions: [], bookmarks: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/applications/mine'),
      api.get('/booths/me'),
      api.get('/sessions/agenda/me'),
    ])
      .then(([appsRes, boothsRes, agendaRes]) => {
        if (!active) return;
        setApplications(appsRes.data.data.applications);
        setBooths(boothsRes.data.data.booths);
        setAgenda(agendaRes.data.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const approved = applications.filter((application) => application.status === 'approved');
  const pending = applications.filter((application) => application.status === 'pending');
  const allocatedBooths = booths.filter((booth) => booth.status === 'allocated');
  const totalViews = booths.reduce((sum, booth) => sum + (booth.views || 0), 0);
  const nextExpo = approved
    .map((application) => application.expo)
    .filter(Boolean)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${today} · ${user.company?.name || 'Exhibitor space'}`}
        title={greetingFor(user)}
        description="Your applications, stand performance and agenda at a glance."
        actions={
          <>
            <Button as={Link} to="/app/exhibitor/applications" variant="secondary" icon={ClipboardList}>
              My applications
            </Button>
            <Button as={Link} to="/app/exhibitor/booth" icon={Store}>
              My booth
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active applications"
          value={applications.filter((item) => ['pending', 'approved'].includes(item.status)).length}
          icon={ClipboardList}
          hint={`${pending.length} awaiting review`}
          accent="amber"
        />
        <StatCard
          label="Confirmed booths"
          value={allocatedBooths.length}
          icon={Store}
          hint={allocatedBooths.map((booth) => booth.code).join(' · ') || 'Apply to get on the floor'}
          accent="violet"
        />
        <StatCard
          label="Booth views"
          value={compactNumber(totalViews)}
          icon={BarChart3}
          hint="Across all your stands"
          accent="cyan"
        />
        <StatCard
          label="Saved sessions"
          value={(agenda.sessions?.length || 0) + (agenda.bookmarks?.length || 0)}
          icon={Bookmark}
          hint="Your personal agenda"
          accent="emerald"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Your applications"
          description="Every conversation with the organizers in one thread"
          action={
            <Button as={Link} to="/app/exhibitor/applications" variant="ghost" size="xs">
              View all
            </Button>
          }
        >
          {loading ? (
            <SkeletonRows rows={3} className="border-0 bg-transparent p-0" />
          ) : applications.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No applications yet"
              description="Find an expo that fits your company and request a booth on the live floor plan."
              action={
                <Button as={Link} to="/expos" size="sm" icon={Compass}>
                  Discover expos
                </Button>
              }
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <div className="space-y-2.5">
              {applications.slice(0, 5).map((application) => (
                <Link
                  key={application._id}
                  to="/app/exhibitor/applications"
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-white">
                      {application.expo?.title || 'Expo'}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                      {application.booth?.code
                        ? `Booth ${application.booth.code} · ${application.booth.hall}`
                        : application.requestedBooth?.code
                          ? `Requested ${application.requestedBooth.code}`
                          : 'No booth selected'}
                    </p>
                  </div>
                  <Badge tone={application.status} dot />
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Next on the floor" description="Your upcoming confirmed expo">
          {loading ? (
            <div className="skeleton h-40 w-full rounded-xl" />
          ) : nextExpo ? (
            <div>
              <div className="flex items-center justify-between">
                <Badge tone={nextExpo.status} dot />
                <span className="text-[10px] text-zinc-500">
                  {daysUntil(nextExpo.startDate) >= 0
                    ? `in ${daysUntil(nextExpo.startDate)} days`
                    : 'in progress'}
                </span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-white">{nextExpo.title}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
                <CalendarDays className="h-3.5 w-3.5" />
                {fmtDate(nextExpo.startDate, 'MMM d')} – {fmtDate(nextExpo.endDate, 'MMM d, yyyy')}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
                <MapPin className="h-3.5 w-3.5" />
                {[nextExpo.venue?.name, nextExpo.venue?.city].filter(Boolean).join(', ') ||
                  'Venue TBA'}
              </p>
              <div className="mt-4 flex gap-2">
                <Button as={Link} to={`/expos/${nextExpo.slug}`} size="sm" className="flex-1">
                  View expo
                </Button>
                <Button as={Link} to="/app/exhibitor/booth" variant="secondary" size="sm">
                  Booth
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/10 text-violet-300">
                <Compass className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-medium text-white">No confirmed expo yet</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Apply to an expo and once approved your stand appears here.
              </p>
              <Button as={Link} to="/expos" size="sm" className="mt-4">
                Find your next expo
              </Button>
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Coming up in your agenda"
        description="Sessions you registered for or saved"
        action={
          <Button as={Link} to="/app/agenda" variant="ghost" size="xs">
            Open agenda
          </Button>
        }
      >
        {loading ? (
          <SkeletonRows rows={2} className="border-0 bg-transparent p-0" />
        ) : [...(agenda.sessions || []), ...(agenda.bookmarks || [])].length === 0 ? (
          <p className="py-4 text-center text-sm text-zinc-500">
            No saved sessions yet — your future self will thank you.
          </p>
        ) : (
          <div className="grid gap-2.5 md:grid-cols-2">
            {[...(agenda.sessions || []), ...(agenda.bookmarks || [])]
              .slice(0, 4)
              .map((session) => (
                <div
                  key={session._id}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <div className="flex h-10 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                    <span className="text-[9px] uppercase text-zinc-500">
                      {fmtDate(session.startTime, 'MMM')}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {fmtDate(session.startTime, 'd')}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-white">{session.title}</p>
                    <p className="truncate text-[10px] text-zinc-500">
                      {fmtTime(session.startTime)} · {session.hall}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/* ------------------------------- Attendee ------------------------------ */

function AttendeeDashboard({ user }) {
  const [agenda, setAgenda] = useState({ tickets: [], sessions: [], bookmarks: [] });
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/sessions/agenda/me'), api.get('/expos?limit=3')])
      .then(([agendaRes, exposRes]) => {
        if (!active) return;
        setAgenda(agendaRes.data.data);
        setExpos(exposRes.data.data.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcoming = useMemo(
    () =>
      (agenda.sessions || [])
        .filter((session) => new Date(session.endTime) >= new Date())
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
        .slice(0, 5),
    [agenda.sessions],
  );

  const saved = (agenda.bookmarks || []).filter(
    (bookmark) => !(agenda.sessions || []).some((session) => session._id === bookmark._id),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${today} · Your event life`}
        title={greetingFor(user)}
        description="Tickets, reserved sessions and the next experiences worth your time."
        actions={
          <>
            <Button as={Link} to="/expos" variant="secondary" icon={Compass}>
              Discover expos
            </Button>
            <Button as={Link} to="/app/agenda" icon={CalendarCheck}>
              Open agenda
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tickets"
          value={agenda.tickets?.length || 0}
          icon={Ticket}
          hint="Digital passes in your wallet"
          accent="violet"
        />
        <StatCard
          label="Confirmed sessions"
          value={agenda.sessions?.length || 0}
          icon={CalendarCheck}
          hint="Seats reserved"
          accent="emerald"
        />
        <StatCard
          label="Saved for later"
          value={agenda.bookmarks?.length || 0}
          icon={Bookmark}
          hint="Bookmarked sessions"
          accent="cyan"
        />
        <StatCard
          label="Next up"
          value={upcoming[0] ? fmtTime(upcoming[0].startTime) : '—'}
          icon={Clock3}
          hint={upcoming[0]?.title || 'Nothing scheduled yet'}
          accent="amber"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Your next sessions"
          description="Chronological, in local time"
          action={
            <Button as={Link} to="/app/agenda" variant="ghost" size="xs">
              Full agenda
            </Button>
          }
        >
          {loading ? (
            <SkeletonRows rows={3} className="border-0 bg-transparent p-0" />
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="A clear calendar"
              description="Reserve a session from any expo schedule and it will appear here."
              action={
                <Button as={Link} to="/expos" size="sm">
                  Browse schedules
                </Button>
              }
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <div className="space-y-3">
              {upcoming.map((session) => {
                const expo = session.expo || {};
                return (
                  <div
                    key={session._id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                  >
                    <div className="flex w-12 shrink-0 flex-col items-center rounded-lg border border-white/10 bg-white/[0.03] py-1.5">
                      <span className="text-[9px] font-medium uppercase text-zinc-500">
                        {fmtDate(session.startTime, 'MMM')}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {fmtDate(session.startTime, 'd')}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-white">{session.title}</p>
                      <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                        {fmtTime(session.startTime)} – {fmtTime(session.endTime)} · {session.hall}
                      </p>
                      {expo.slug && (
                        <Link
                          to={`/expos/${expo.slug}`}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-violet-300 hover:text-violet-200"
                        >
                          {expo.title} <ArrowUpRight className="h-2.5 w-2.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Your tickets" description="Everything you are attending">
          {loading ? (
            <SkeletonRows rows={3} className="border-0 bg-transparent p-0" />
          ) : (agenda.tickets || []).length === 0 ? (
            <div className="py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/10 text-violet-300">
                <Ticket className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-medium text-white">No tickets yet</p>
              <p className="mt-1 text-xs text-zinc-500">Grab a free pass to your first expo.</p>
              <Button as={Link} to="/expos" size="sm" className="mt-4">
                Find an expo
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {agenda.tickets.slice(0, 4).map((ticket) => (
                <Link
                  key={ticket._id}
                  to={`/expos/${ticket.expo?.slug}`}
                  className="group block overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.02] transition hover:border-white/20"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-white/[0.08] px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold text-white">
                        {ticket.expo?.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-zinc-500">
                        {fmtDate(ticket.expo?.startDate, 'MMM d')} · {ticket.ticketType}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-600 transition group-hover:text-violet-300" />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2">
                    <span className="font-mono text-[10px] tracking-wider text-zinc-500">
                      {ticket.reference}
                    </span>
                    <Badge tone={ticket.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      {saved.length > 0 && (
        <SectionCard
          title="Saved for later"
          description="Bookmarked, not yet booked"
          action={
            <Button as={Link} to="/app/agenda" variant="ghost" size="xs">
              Manage
            </Button>
          }
        >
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
                  <p className="truncate text-[13px] font-medium text-white">{session.title}</p>
                  <p className="truncate text-[10px] text-zinc-500">
                    {fmtDateTime(session.startTime)} · {session.expo?.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <div>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Recommended for you</h2>
            <p className="mt-1 text-xs text-zinc-500">Freshly curated experiences on EventSphere</p>
          </div>
          <Button as={Link} to="/expos" variant="secondary" size="sm">
            Browse all <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [0, 1, 2].map((item) => <SkeletonCard key={item} />)
            : expos.map((expo) => <ExpoCard key={expo._id} expo={expo} />)}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'exhibitor') return <ExhibitorDashboard user={user} />;
  if (user.role === 'attendee') return <AttendeeDashboard user={user} />;
  return <ManagerDashboard user={user} />;
}
