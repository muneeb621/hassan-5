import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Eye,
  LayoutGrid,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Store,
  Trash2,
  Undo2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, money } from '../../lib/utils';

export default function MyBooth() {
  const { user } = useAuth();
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({ description: '', products: '', staff: [] });
  const [saving, setSaving] = useState(false);
  const [staffDraft, setStaffDraft] = useState({ name: '', role: '', email: '' });
  const [releasing, setReleasing] = useState(false);
  const [confirmRelease, setConfirmRelease] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get('/booths/me')
      .then((response) => {
        if (!active) return;
        const items = response.data.data.booths;
        setBooths(items);
        setSelectedId(items[0]?._id || null);
      })
      .catch((error) => toast.error(apiError(error)))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selected = useMemo(
    () => booths.find((booth) => booth._id === selectedId) || null,
    [booths, selectedId],
  );

  useEffect(() => {
    if (!selected) return;
    setForm({
      description: selected.description || '',
      products: (selected.products || []).join(', '),
      staff: selected.staff || [],
    });
    setStaffDraft({ name: '', role: '', email: '' });
  }, [selected]);

  const allocated = booths.filter((booth) => booth.status === 'allocated');
  const pending = booths.filter((booth) => booth.status === 'pending');
  const totalViews = booths.reduce((sum, booth) => sum + (booth.views || 0), 0);
  const totalProducts = allocated.reduce((sum, booth) => sum + (booth.products?.length || 0), 0);
  const totalStaff = allocated.reduce((sum, booth) => sum + (booth.staff?.length || 0), 0);
  const editable = selected?.status === 'allocated';

  const addStaff = () => {
    if (!staffDraft.name.trim()) {
      toast.error('Add a name for this team member.');
      return;
    }
    setForm((previous) => ({ ...previous, staff: [...previous.staff, staffDraft] }));
    setStaffDraft({ name: '', role: '', email: '' });
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const { data } = await api.put(`/booths/${selected._id}/details`, {
        description: form.description.trim(),
        products: form.products
          .split(',')
          .map((product) => product.trim())
          .filter(Boolean),
        staff: form.staff
          .map((member) => ({
            name: member.name?.trim() || '',
            role: member.role?.trim() || '',
            email: member.email?.trim() || '',
          }))
          .filter((member) => member.name),
      });
      setBooths((previous) =>
        previous.map((booth) =>
          booth._id === selected._id ? { ...booth, ...data.data.booth } : booth,
        ),
      );
      toast.success('Booth updated — visitors see it live.');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const release = async () => {
    if (!selected) return;
    setReleasing(true);
    try {
      await api.post(`/booths/${selected._id}/release`);
      const remaining = booths.filter((booth) => booth._id !== selected._id);
      setBooths(remaining);
      setSelectedId(remaining[0]?._id || null);
      setConfirmRelease(false);
      toast.success(`Booth ${selected.code} released back to the floor`);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setReleasing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <SkeletonRows rows={4} />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (booths.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Exhibitor studio"
          title="Your booth, your stage."
          description="Once an application is approved your stand appears here with full control over what visitors see."
        />
        <EmptyState
          icon={Store}
          title="No booth yet"
          description="Apply to an expo and choose a spot on the live floor plan. Approved stands land right here."
          action={
            <Button as={Link} to="/expos" icon={Sparkles}>
              Find your expo
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Exhibitor studio"
        title="Your booth, your stage."
        description="Shape the story visitors discover on the floor and keep your team details ready for showtime."
        actions={
          <Button as={Link} to="/expos" variant="secondary" icon={LayoutGrid}>
            Browse floor plans
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Confirmed booths', value: allocated.length, icon: Store, hint: 'Live on the floor' },
          { label: 'Booth views', value: totalViews, icon: Eye, hint: 'All-time profile opens' },
          { label: 'Products', value: totalProducts, icon: Building2, hint: 'Showcased across stands' },
          { label: 'Team on stand', value: totalStaff, icon: Users, hint: 'Staff listed publicly' },
        ].map((stat) => (
          <div key={stat.label} className="glass flex items-center gap-3.5 rounded-2xl p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-300">
              <stat.icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-xl font-semibold leading-none text-white">{stat.value}</p>
              <p className="mt-1.5 text-[10px] uppercase tracking-wider text-zinc-500">{stat.label}</p>
              <p className="mt-0.5 text-[10px] text-zinc-600">{stat.hint}</p>
            </div>
          </div>
        ))}
      </div>

      {booths.length > 1 && (
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {booths.map((booth) => (
            <button
              key={booth._id}
              type="button"
              onClick={() => setSelectedId(booth._id)}
              className={cn(
                'flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition',
                selectedId === booth._id
                  ? 'border-violet-400/30 bg-violet-500/10'
                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
              )}
            >
              <span className="font-mono text-xs font-bold text-white">{booth.code}</span>
              <span className="max-w-[140px] truncate text-[10px] text-zinc-500">
                {booth.expo?.title}
              </span>
              <Badge tone={booth.status} className="px-1.5 py-0 text-[9px]" />
            </button>
          ))}
        </div>
      )}

      {selected?.status === 'pending' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <p className="text-sm font-semibold text-amber-100">Booth {selected.code} is on hold</p>
            <p className="mt-1 text-[12px] leading-relaxed text-amber-200/80">
              Your reservation is waiting for organizer approval. You can edit the public details
              once the booth is confirmed.
            </p>
            <Button
              as={Link}
              to="/app/exhibitor/applications"
              variant="outline"
              size="xs"
              className="mt-3"
            >
              Track application
            </Button>
            <Button
              variant="outline"
              size="xs"
              className="ml-2 mt-3 text-amber-200 hover:border-amber-400/30 hover:bg-amber-400/10"
              onClick={() => setConfirmRelease(true)}
            >
              <Undo2 className="h-3.5 w-3.5" /> Release hold
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <section className="glass overflow-hidden rounded-2xl">
            <div className="relative h-28">
              {selected?.expo?.coverImage ? (
                <img src={selected.expo.coverImage} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="dot-pattern h-full w-full bg-gradient-to-r from-violet-600/25 via-indigo-700/15 to-cyan-500/10" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900 to-transparent" />
            </div>
            <div className="relative -mt-8 px-5 pb-5 sm:px-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={selected?.status} dot />
                    <span className="chip text-[10px]">
                      <MapPin className="h-2.5 w-2.5" /> {selected?.hall}
                    </span>
                    <span className="chip text-[10px] capitalize">{selected?.size} stand</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                    Booth {selected?.code}
                  </h2>
                  <p className="mt-1 text-[12px] text-zinc-400">{selected?.expo?.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-right">
                    <p className="text-[9px] uppercase tracking-wider text-zinc-500">Views</p>
                    <p className="text-sm font-semibold text-white">{selected?.views || 0}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-right">
                    <p className="text-[9px] uppercase tracking-wider text-zinc-500">Price</p>
                    <p className="text-sm font-semibold text-white">
                      {selected?.price ? money(selected.price) : 'Included'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-violet-300" />
                  {fmtDate(selected?.expo?.startDate, 'MMM d')} –{' '}
                  {fmtDate(selected?.expo?.endDate, 'MMM d, yyyy')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-violet-300" />
                  {[selected?.expo?.venue?.name, selected?.expo?.venue?.city]
                    .filter(Boolean)
                    .join(', ') || 'Venue TBA'}
                </span>
                {selected?.expo?.slug && (
                  <Link
                    to={`/expos/${selected.expo.slug}?tab=floorplan`}
                    className="inline-flex items-center gap-1 font-medium text-violet-300 hover:text-violet-200"
                  >
                    See it on the floor <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Public booth details</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Everything here appears on the expo floor plan and your exhibitor profile.
                </p>
              </div>
              {!editable && (
                <span className="chip text-[10px] text-amber-300">Locked until approved</span>
              )}
            </div>

            <div className="mt-5 space-y-4">
              <Field
                label="Booth description"
                htmlFor="booth-description"
                hint="Tell visitors what they will see, touch and take away."
              >
                <Textarea
                  id="booth-description"
                  rows={4}
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, description: event.target.value }))
                  }
                  placeholder="Step into our demo arena and watch the Atlas Arm sort a live warehouse stream…"
                  disabled={!editable}
                />
              </Field>

              <Field
                label="Products shown"
                htmlFor="booth-products"
                hint="Comma separated. Keep it to the highlights."
              >
                <Input
                  id="booth-products"
                  value={form.products}
                  onChange={(event) =>
                    setForm((previous) => ({ ...previous, products: event.target.value }))
                  }
                  placeholder="Atlas Arm, Fleet OS, Vision Kit"
                  disabled={!editable}
                />
              </Field>

              {form.products.trim() && (
                <div className="flex flex-wrap gap-1.5">
                  {form.products
                    .split(',')
                    .map((product) => product.trim())
                    .filter(Boolean)
                    .slice(0, 12)
                    .map((product) => (
                      <span key={product} className="chip text-[10px]">
                        {product}
                      </span>
                    ))}
                </div>
              )}

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-zinc-200">Team on the stand</p>
                    <p className="text-[10px] text-zinc-500">
                      Help visitors and press find the right person.
                    </p>
                  </div>
                  <span className="chip text-[10px]">{form.staff.length} people</span>
                </div>

                {form.staff.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {form.staff.map((member, index) => (
                      <div
                        key={`${member.name}-${index}`}
                        className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                      >
                        <Avatar name={member.name} size="xs" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-medium text-zinc-200">
                            {member.name}
                          </p>
                          <p className="truncate text-[10px] text-zinc-500">
                            {[member.role, member.email].filter(Boolean).join(' · ') || 'Team member'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!editable}
                          onClick={() =>
                            setForm((previous) => ({
                              ...previous,
                              staff: previous.staff.filter((_, itemIndex) => itemIndex !== index),
                            }))
                          }
                          aria-label={`Remove ${member.name}`}
                          className="grid h-7 w-7 place-items-center rounded-md text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {editable && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_1.2fr_auto]">
                    <Input
                      value={staffDraft.name}
                      onChange={(event) =>
                        setStaffDraft((previous) => ({ ...previous, name: event.target.value }))
                      }
                      placeholder="Name"
                      aria-label="Staff name"
                      className="h-9 text-xs"
                    />
                    <Input
                      value={staffDraft.role}
                      onChange={(event) =>
                        setStaffDraft((previous) => ({ ...previous, role: event.target.value }))
                      }
                      placeholder="Role"
                      aria-label="Staff role"
                      className="h-9 text-xs"
                    />
                    <Input
                      value={staffDraft.email}
                      onChange={(event) =>
                        setStaffDraft((previous) => ({ ...previous, email: event.target.value }))
                      }
                      placeholder="Email"
                      aria-label="Staff email"
                      className="h-9 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={addStaff}
                      aria-label="Add staff member"
                    >
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] text-zinc-600">
                  Saved changes broadcast live to everyone viewing the floor.
                </p>
                <Button
                  size="sm"
                  loading={saving}
                  disabled={!editable}
                  onClick={save}
                  icon={Save}
                >
                  Save booth
                </Button>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="glass overflow-hidden rounded-2xl">
            <div className="border-b border-white/[0.06] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Visitor preview
              </p>
            </div>
            <div className="p-5">
              <div className="flex items-start gap-3">
                <Avatar
                  src={selected?.exhibitor?.company?.logo || user?.company?.logo || user?.avatar}
                  name={
                    selected?.exhibitor?.company?.name ||
                    user?.company?.name ||
                    user?.name ||
                    'Your company'
                  }
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[15px] font-semibold text-white">
                    {selected?.exhibitor?.company?.name || user?.company?.name || 'Your company'}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                    {selected?.hall} · Booth {selected?.code}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-violet-400/20 bg-violet-500/10 px-1.5 py-0.5 text-[9px] font-medium text-violet-300">
                    <Store className="h-2.5 w-2.5" /> {selected?.size} stand
                  </span>
                </div>
              </div>

              <p className="mt-3 line-clamp-4 min-h-[64px] text-[12px] leading-relaxed text-zinc-400">
                {form.description ||
                  'Your booth story appears here. Add a description to give visitors a reason to stop by.'}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(form.products
                  ? form.products.split(',').map((product) => product.trim()).filter(Boolean)
                  : []
                )
                  .slice(0, 4)
                  .map((product) => (
                    <span key={product} className="chip text-[10px]">
                      {product}
                    </span>
                  ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[10px] text-zinc-500">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" /> {selected?.views || 0} views
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" /> {form.staff.length} staff
                </span>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Performance</h3>
              <BarChart3 className="h-4 w-4 text-cyan-300" />
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>Profile completeness</span>
                <span>
                  {Math.round(
                    ([form.description.trim(), form.products.trim(), form.staff.length > 0].filter(
                      Boolean,
                    ).length /
                      3) *
                      100,
                  )}
                  %
                </span>
              </div>
              <ProgressBar
                value={
                  ([form.description.trim(), form.products.trim(), form.staff.length > 0].filter(
                    Boolean,
                  ).length /
                    3) *
                  100
                }
                className="mt-2"
              />
            </div>
            <ul className="mt-4 space-y-2 text-[11px]">
              {[
                { label: 'Booth description', done: Boolean(form.description.trim()) },
                { label: 'Products listed', done: Boolean(form.products.trim()) },
                { label: 'Team added', done: form.staff.length > 0 },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span
                    className={cn(
                      'grid h-4 w-4 place-items-center rounded-full border',
                      item.done
                        ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                        : 'border-white/10 text-zinc-600',
                    )}
                  >
                    {item.done ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
                  </span>
                  <span className={item.done ? 'text-zinc-300' : 'text-zinc-500'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {pending.length > 0 && (
            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5">
              <p className="text-sm font-semibold text-amber-100">
                {pending.length} reservation{pending.length === 1 ? '' : 's'} awaiting approval
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-200/75">
                You will be notified as soon as the organizer confirms the stand.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-violet-300" /> Stand-out tip
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
              Booths with a description and three or more products get noticed far more often.
              Add a live demo line to your description.
            </p>
            <Link
              to="/app/support"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
            >
              Ask the team for feedback <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmRelease}
        onClose={() => setConfirmRelease(false)}
        title="Release this booth hold?"
        description="The stand returns to the floor immediately and other exhibitors can request it."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmRelease(false)}>
              Keep holding
            </Button>
            <Button variant="danger" loading={releasing} onClick={release} icon={Undo2}>
              Release booth
            </Button>
          </>
        }
      >
        {selected && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-sm font-semibold text-white">
              Booth {selected.code} · {selected.hall}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {selected.expo?.title} · {selected.size} stand
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
              Your application stays open — you can request another booth from the expo floor plan.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
