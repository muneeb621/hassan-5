import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Compass,
  FileText,
  MapPin,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Store,
  Undo2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, relativeTime } from '../../lib/utils';

const filters = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'In review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Declined' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

function Timeline({ application }) {
  const steps = [
    { key: 'submitted', label: 'Submitted', at: application.createdAt },
    {
      key: 'review',
      label: 'Under review',
      at: application.status !== 'withdrawn' ? application.createdAt : null,
    },
    {
      key: 'decision',
      label:
        application.status === 'approved'
          ? 'Approved'
          : application.status === 'rejected'
            ? 'Declined'
            : 'Decision',
      at: application.reviewedAt,
    },
  ];
  const decisionIndex =
    application.status === 'approved' || application.status === 'rejected' ? 2 : 1;

  return (
    <ol className="flex items-start gap-1">
      {steps.map((step, index) => {
        const complete = index <= decisionIndex;
        const failed = application.status === 'rejected' && index === 2;
        return (
          <li key={step.key} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span
                className={cn(
                  'h-px flex-1',
                  index === 0 ? 'bg-transparent' : complete ? 'bg-white/20' : 'bg-white/[0.07]',
                )}
              />
              <span
                className={cn(
                  'mx-1.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-semibold',
                  failed
                    ? 'border-red-400/30 bg-red-400/10 text-red-300'
                    : complete
                      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                      : 'border-white/10 bg-white/[0.03] text-zinc-600',
                )}
              >
                {failed ? '✕' : complete ? '✓' : index + 1}
              </span>
              <span
                className={cn(
                  'h-px flex-1',
                  index === steps.length - 1
                    ? 'bg-transparent'
                    : index < decisionIndex
                      ? 'bg-white/20'
                      : 'bg-white/[0.07]',
                )}
              />
            </div>
            <p
              className={cn(
                'mt-1.5 truncate text-[9px] font-medium uppercase tracking-wider',
                complete ? 'text-zinc-400' : 'text-zinc-600',
              )}
            >
              {step.label}
            </p>
            {step.at && (
              <p className="mt-0.5 truncate text-[9px] text-zinc-600">
                {fmtDate(step.at, 'MMM d')}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [withdrawing, setWithdrawing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/applications/mine')
      .then((response) => setApplications(response.data.data.applications))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const visible = useMemo(
    () => (filter ? applications.filter((item) => item.status === filter) : applications),
    [applications, filter],
  );

  const counts = useMemo(
    () =>
      applications.reduce(
        (acc, item) => ({ ...acc, [item.status]: (acc[item.status] || 0) + 1 }),
        {},
      ),
    [applications],
  );

  const withdraw = async () => {
    if (!withdrawing) return;
    setBusy(true);
    try {
      await api.patch(`/applications/${withdrawing._id}/withdraw`);
      setApplications((previous) =>
        previous.map((item) =>
          item._id === withdrawing._id
            ? { ...item, status: 'withdrawn', requestedBooth: null }
            : item,
        ),
      );
      toast.success('Application withdrawn');
      setWithdrawing(null);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Exhibitor space"
        title="Your applications, beautifully tracked."
        description="Follow every conversation with the organizers from first submission to booth confirmation."
        actions={
          <Button as={Link} to="/expos" icon={Compass}>
            Discover expos
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: 'Active',
            value: (counts.pending || 0) + (counts.approved || 0),
            icon: ClipboardList,
            hint: 'In review or confirmed',
          },
          {
            label: 'Booths confirmed',
            value: counts.approved || 0,
            icon: Store,
            hint: 'Ready for the floor',
          },
          {
            label: 'Needs attention',
            value: counts.rejected || 0,
            icon: MessageSquare,
            hint: 'Check the organizer note',
          },
        ].map((stat) => (
          <div key={stat.label} className="glass flex items-center gap-3.5 rounded-2xl p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-300">
              <stat.icon className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-xl font-semibold leading-none text-white">{stat.value}</p>
              <p className="mt-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
                {stat.label}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-600">{stat.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
        {filters.map((item) => {
          const count = item.value ? counts[item.value] || 0 : applications.length;
          return (
            <button
              key={item.value || 'all'}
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

      {loading ? (
        <SkeletonRows rows={4} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={applications.length ? 'Nothing in this view' : 'Your first stand awaits'}
          description={
            applications.length
              ? 'Try another status filter, or start a fresh application to a new expo.'
              : 'Apply to an expo, pick a booth on the live floor plan and the organizers take it from there.'
          }
          action={
            <Button as={Link} to="/expos" icon={Compass}>
              Explore expos
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((application, index) => {
            const expo = application.expo || {};
            const canWithdraw = application.status === 'pending';
            return (
              <motion.article
                key={application._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="glass overflow-hidden rounded-2xl"
              >
                <div className="flex flex-col gap-5 p-5 lg:flex-row">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="relative hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 sm:block">
                      {expo.coverImage ? (
                        <img
                          src={expo.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="dot-pattern h-full w-full bg-gradient-to-br from-violet-600/30 to-cyan-500/15" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={application.status} dot />
                        <span className="chip text-[10px]">{application.category}</span>
                        {application.requestedBooth && (
                          <span className="chip text-[10px]">
                            <MapPin className="h-2.5 w-2.5" /> Requested{' '}
                            {application.requestedBooth.code}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 truncate font-display text-lg font-semibold text-white">
                        {expo.title || 'Expo application'}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3 w-3" />
                          {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-3 w-3" /> {application.companyName}
                        </span>
                        <span className="text-zinc-600">Applied {relativeTime(application.createdAt)}</span>
                      </p>

                      <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                        <Timeline application={application} />
                      </div>

                      {application.reviewNote && (
                        <div
                          className={cn(
                            'mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[11px] leading-relaxed',
                            application.status === 'rejected'
                              ? 'border-red-400/20 bg-red-400/[0.06] text-red-200'
                              : 'border-violet-400/20 bg-violet-500/[0.06] text-violet-200',
                          )}
                        >
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            <span className="font-semibold">Organizer note:</span>{' '}
                            {application.reviewNote}
                          </span>
                        </div>
                      )}

                      {application.booth && (
                        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] px-3.5 py-2.5">
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-white">
                              Booth {application.booth.code} · {application.booth.hall}
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              {application.booth.size} stand · confirmed by the organizer
                            </p>
                          </div>
                          <Button as={Link} to="/app/exhibitor/booth" size="xs" variant="secondary">
                            Manage booth
                          </Button>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-zinc-600">
                        {application.products?.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <FileText className="h-3 w-3" /> {application.products.length} products
                          </span>
                        )}
                        {application.documents?.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <FileText className="h-3 w-3" /> {application.documents.length} documents
                          </span>
                        )}
                        <span>Preference: {application.boothPreference?.size || 'medium'} / {application.boothPreference?.hall || 'Main Hall'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-row gap-2 border-t border-white/[0.06] pt-4 lg:w-[180px] lg:flex-col lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <Button as={Link} to={`/expos/${expo.slug}`} variant="secondary" size="sm" className="flex-1">
                      View expo <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>

                    {canWithdraw && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-red-300 hover:border-red-400/30 hover:bg-red-500/10"
                        onClick={() => setWithdrawing(application)}
                      >
                        <Undo2 className="h-3.5 w-3.5" /> Withdraw
                      </Button>
                    )}

                    {['rejected', 'withdrawn'].includes(application.status) && expo.slug && (
                      <Button
                        as={Link}
                        to={`/app/exhibitor/apply/${expo._id}`}
                        size="sm"
                        className="flex-1"
                        icon={RotateCcw}
                      >
                        Apply again
                      </Button>
                    )}

                    {application.status === 'approved' && expo.slug && (
                      <Button as={Link} to={`/expos/${expo.slug}?tab=floorplan`} size="sm" className="flex-1">
                        Floor plan
                      </Button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(withdrawing)}
        onClose={() => setWithdrawing(null)}
        title="Withdraw this application?"
        description="The organizers will be notified and any booth you are holding returns to the floor."
        footer={
          <>
            <Button variant="ghost" onClick={() => setWithdrawing(null)}>
              Keep it active
            </Button>
            <Button variant="danger" loading={busy} onClick={withdraw}>
              Withdraw application
            </Button>
          </>
        }
      >
        {withdrawing && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-sm font-semibold text-white">{withdrawing.expo?.title}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
              <Clock3 className="h-3 w-3" /> Submitted {relativeTime(withdrawing.createdAt)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-500">
              You can apply again later while applications remain open.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
