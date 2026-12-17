import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import ExpoForm from '../../components/ExpoForm';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { cn, fmtDate, money } from '../../lib/utils';

const filters = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
];

export default function ManageExpos() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get('/expos/mine')
      .then((response) => setExpos(response.data.data.expos))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return expos.filter((expo) => {
      if (filter && expo.status !== filter) return false;
      if (!term) return true;
      return [expo.title, expo.theme, expo.venue?.city].filter(Boolean).some((value) =>
        String(value).toLowerCase().includes(term),
      );
    });
  }, [expos, filter, search]);

  const changeStatus = async (expo, status) => {
    setBusy(`${expo._id}-${status}`);
    try {
      const { data } = await api.patch(`/expos/${expo._id}/status`, { status });
      setExpos((previous) =>
        previous.map((item) => (item._id === expo._id ? { ...item, status: data.data.expo.status } : item)),
      );
      toast.success(`Expo moved to ${status}`);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(deleting._id);
    try {
      await api.delete(`/expos/${deleting._id}`);
      setExpos((previous) => previous.filter((item) => item._id !== deleting._id));
      toast.success('Expo deleted');
      setDeleting(null);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const totalBooths = expos.reduce((sum, expo) => sum + (expo.stats?.booths || 0), 0);
  const pending = expos.reduce((sum, expo) => sum + (expo.stats?.pendingApplications || 0), 0);
  const registrations = expos.reduce((sum, expo) => sum + (expo.stats?.registrations || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Expo studio"
        title="Design the rooms people remember."
        description="Create and launch expos, then manage the floor plan, applications and schedule from one place."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            New expo
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Expos', value: expos.length, icon: Sparkles },
          { label: 'Booths designed', value: totalBooths, icon: LayoutGrid },
          { label: 'Registrations', value: registrations, icon: Users },
          { label: 'Pending reviews', value: pending, icon: ClipboardList },
        ].map((stat) => (
          <div key={stat.label} className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.05] text-violet-300">
              <stat.icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-lg font-semibold leading-none text-white">{stat.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-500">
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {filters.map((item) => {
            const count = item.value
              ? expos.filter((expo) => expo.status === item.value).length
              : expos.length;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition',
                  filter === item.value
                    ? 'bg-white/[0.09] text-white'
                    : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200',
                )}
              >
                {item.label}
                <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-500">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your expos…"
            className="input h-10 py-0 pl-10"
            aria-label="Search your expos"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <SkeletonCard key={item} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={expos.length ? 'No expos match this view' : 'Your first expo starts here'}
          description={
            expos.length
              ? 'Adjust the filter or search term to see your other expos.'
              : 'Create an expo, design the floor plan and open applications in minutes.'
          }
          action={
            expos.length ? (
              <Button variant="secondary" size="sm" onClick={() => { setFilter(''); setSearch(''); }}>
                Clear filters
              </Button>
            ) : (
              <Button
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                Create your first expo
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((expo) => {
            const occupancy = expo.stats?.booths
              ? Math.round((expo.stats.allocatedBooths / expo.stats.booths) * 100)
              : 0;
            return (
              <article key={expo._id} className="glass group relative flex flex-col overflow-hidden rounded-2xl">
                <div className="relative aspect-[16/8] overflow-hidden">
                  {expo.coverImage ? (
                    <img
                      src={expo.coverImage}
                      alt={expo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="dot-pattern h-full w-full bg-gradient-to-br from-violet-600/25 via-indigo-700/15 to-cyan-500/10" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                  <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                    <Badge tone={expo.status} dot />
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(expo);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${expo.title}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-white/15 bg-ink-950/50 text-zinc-300 backdrop-blur transition hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="absolute inset-x-3.5 bottom-2.5">
                    <h2 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-white">
                      {expo.title}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-zinc-400">
                      <CalendarDays className="h-3 w-3" />
                      {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
                      {expo.venue?.city ? ` · ${expo.venue.city}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                      <p className="text-sm font-semibold text-white">{expo.stats?.registrations || 0}</p>
                      <p className="text-[9px] uppercase tracking-wider text-zinc-500">Going</p>
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                      <p className="text-sm font-semibold text-white">
                        {expo.stats?.allocatedBooths || 0}/{expo.stats?.booths || 0}
                      </p>
                      <p className="text-[9px] uppercase tracking-wider text-zinc-500">Booths</p>
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] py-2">
                      <p className="text-sm font-semibold text-white">
                        {expo.stats?.pendingApplications || 0}
                      </p>
                      <p className="text-[9px] uppercase tracking-wider text-zinc-500">Pending</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span>Floor occupancy</span>
                      <span>{occupancy}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                        style={{ width: `${occupancy}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      as={Link}
                      to={`/app/admin/expos/${expo._id}`}
                      size="sm"
                      className="flex-1"
                      icon={Settings2}
                    >
                      Manage
                    </Button>
                    <Button
                      as={Link}
                      to={`/expos/${expo.slug}`}
                      variant="outline"
                      size="sm"
                      aria-label="View public page"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                    <button
                      type="button"
                      onClick={() => setDeleting(expo)}
                      aria-label={`Delete ${expo.title}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-500 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
                    {expo.status === 'draft' && (
                      <Button
                        size="xs"
                        variant="success"
                        loading={busy === `${expo._id}-published`}
                        onClick={() => changeStatus(expo, 'published')}
                      >
                        Publish
                      </Button>
                    )}
                    {expo.status === 'published' && (
                      <Button
                        size="xs"
                        variant="secondary"
                        loading={busy === `${expo._id}-live`}
                        onClick={() => changeStatus(expo, 'live')}
                      >
                        Go live
                      </Button>
                    )}
                    {expo.status === 'live' && (
                      <Button
                        size="xs"
                        variant="secondary"
                        loading={busy === `${expo._id}-completed`}
                        onClick={() => changeStatus(expo, 'completed')}
                      >
                        Close expo
                      </Button>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-zinc-500">
                      <BarChart3 className="h-3 w-3" />
                      {money(expo.stats?.sessionRegistrations ? expo.ticketPrice * expo.stats.registrations : 0)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ExpoForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        expo={editing}
        onSaved={(saved) => {
          setExpos((previous) => {
            const exists = previous.some((item) => item._id === saved._id);
            return exists
              ? previous.map((item) => (item._id === saved._id ? { ...item, ...saved } : item))
              : [{ ...saved, stats: { booths: 0, allocatedBooths: 0, registrations: 0, pendingApplications: 0 } }, ...previous];
          });
        }}
        isAdmin={user?.role === 'admin'}
      />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this expo?"
        description="This permanently removes the expo, its booths, applications, sessions and registrations."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Keep expo
            </Button>
            <Button variant="danger" loading={busy === deleting?._id} onClick={remove}>
              Delete permanently
            </Button>
          </>
        }
      >
        {deleting && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-sm font-semibold text-white">{deleting.title}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
              <MapPin className="h-3 w-3" />
              {[deleting.venue?.city, deleting.venue?.country].filter(Boolean).join(', ') ||
                'Location TBA'}
            </p>
            <p className="mt-2 text-xs text-zinc-500">
              {deleting.stats?.registrations || 0} registrations ·{' '}
              {deleting.stats?.booths || 0} booths · {deleting.stats?.sessions || 0} sessions
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
