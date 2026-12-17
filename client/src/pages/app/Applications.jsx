import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Mail,
  MapPin,
  Phone,
  Search,
  Store,
  X,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { Field, Select, Textarea } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, relativeTime } from '../../lib/utils';

const tabs = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: '', label: 'All' },
];

export default function Applications() {
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [decision, setDecision] = useState('approved');
  const [note, setNote] = useState('');
  const [boothId, setBoothId] = useState('');
  const [booths, setBooths] = useState([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = () => {
    setLoading(true);
    const params = { limit: 8, page };
    if (status) params.status = status;
    if (query) params.q = query;
    api
      .get('/applications', { params })
      .then((response) => setData(response.data.data))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [status, query, page]);

  const openReview = async (application, nextDecision) => {
    setActive(application);
    setDecision(nextDecision || (application.status === 'pending' ? 'approved' : application.status));
    setNote(application.reviewNote || '');
    setBoothId(application.requestedBooth?._id || application.booth?._id || '');
    setBooths([]);
    setReviewOpen(true);
    if (application.expo?._id) {
      try {
        const response = await api.get(`/booths/expo/${application.expo._id}`);
        setBooths(response.data.data.booths);
      } catch {
        setBooths([]);
      }
    }
  };

  const submitReview = async () => {
    if (!active) return;
    setSaving(true);
    try {
      const payload = { status: decision, reviewNote: note.trim() };
      if (decision === 'approved' && boothId) payload.booth = boothId;
      const response = await api.patch(`/applications/${active._id}/review`, payload);
      const updated = response.data.data.application;
      setData((previous) => ({
        ...previous,
        items: previous.items
          .map((item) => (item._id === updated._id ? { ...item, ...updated } : item))
          .filter((item) => !status || item.status === status),
      }));
      toast.success(`Application ${decision}`);
      setReviewOpen(false);
      setActive(null);
      if (status && status !== decision) load();
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const counts = useMemo(() => {
    return data.items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});
  }, [data.items]);

  const availableBooths = booths.filter(
    (booth) =>
      booth.status === 'available' ||
      booth._id === active?.requestedBooth?._id ||
      (booth.status === 'pending' && String(booth.reservedBy) === String(active?.exhibitor?._id)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Applications inbox"
        title="Every exhibitor request, one calm queue."
        description="Review company profiles, check documents and assign a booth without leaving the page."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.025] p-1">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={cn(
                'shrink-0 rounded-xl px-3.5 py-2 text-[12px] font-medium transition',
                status === tab.value
                  ? 'bg-white/[0.09] text-white'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search company or category…"
            className="input h-10 py-0 pl-10"
            aria-label="Search applications"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={status ? `No ${status} applications` : 'No applications yet'}
          description={
            status === 'pending'
              ? 'When exhibitors apply to your expos, their requests land here for a decision.'
              : 'Try another status or clear the search to see more requests.'
          }
        />
      ) : (
        <div className="space-y-3">
          {data.items.map((application) => (
            <motion.article
              key={application._id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Avatar
                    src={application.exhibitor?.avatar || application.exhibitor?.company?.logo}
                    name={application.companyName}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-display text-[15px] font-semibold text-white">
                        {application.companyName}
                      </h2>
                      <Badge tone={application.status} dot />
                      {application.category && (
                        <span className="chip text-[10px]">{application.category}</span>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3 w-3" /> {application.expo?.title}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3 w-3" /> {application.contactEmail || application.exhibitor?.email}
                      </span>
                      {application.phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3 w-3" /> {application.phone}
                        </span>
                      )}
                      <span className="text-zinc-600">{relativeTime(application.createdAt)}</span>
                    </p>
                    <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-zinc-400">
                      {application.description || 'No description provided.'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {(application.products || []).slice(0, 4).map((product) => (
                        <span key={product} className="chip text-[10px]">
                          {product}
                        </span>
                      ))}
                      {application.documents?.length > 0 && (
                        <span className="chip text-[10px]">
                          <FileText className="h-2.5 w-2.5" /> {application.documents.length} docs
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 lg:w-[220px]">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-[11px]">
                    <p className="flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Requested booth</span>
                      <span className="font-medium text-zinc-200">
                        {application.requestedBooth?.code || 'Any'}
                      </span>
                    </p>
                    <p className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Assigned booth</span>
                      <span className="font-medium text-zinc-200">
                        {application.booth?.code || '—'}
                      </span>
                    </p>
                    <p className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-zinc-500">Preference</span>
                      <span className="font-medium capitalize text-zinc-200">
                        {application.boothPreference?.size || 'medium'}
                      </span>
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {application.status === 'pending' ? (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          className="flex-1"
                          icon={Check}
                          onClick={() => openReview(application, 'approved')}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-300 hover:border-red-400/30 hover:bg-red-500/10"
                          onClick={() => openReview(application, 'rejected')}
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => openReview(application, application.status)}
                      >
                        Review again
                      </Button>
                    )}
                  </div>
                  <Link
                    to={`/app/admin/expos/${application.expo?._id}`}
                    className="text-center text-[10px] font-medium text-violet-300 transition hover:text-violet-200"
                  >
                    Open expo dashboard
                  </Link>
                </div>
              </div>

              {application.reviewNote && (
                <p className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] text-zinc-400">
                  <span className="font-semibold text-zinc-300">Review note:</span>{' '}
                  {application.reviewNote}
                </p>
              )}
            </motion.article>
          ))}
        </div>
      )}

      {data.pagination && data.pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>
          <span className="text-xs text-zinc-500">
            Page {data.pagination.page} of {data.pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!data.pagination.hasNext}
            onClick={() => setPage((value) => value + 1)}
          >
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        size="md"
        title="Review application"
        description={active ? `${active.companyName} · ${active.expo?.title}` : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={saving}
              variant={decision === 'approved' ? 'success' : decision === 'rejected' ? 'danger' : 'primary'}
              onClick={submitReview}
              icon={decision === 'approved' ? CheckCircle2 : decision === 'rejected' ? XCircle : undefined}
            >
              {decision === 'approved'
                ? boothId
                  ? 'Approve & assign booth'
                  : 'Approve application'
                : decision === 'rejected'
                  ? 'Reject application'
                  : 'Move to pending'}
            </Button>
          </>
        }
      >
        {active && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <Avatar
                src={active.exhibitor?.avatar || active.exhibitor?.company?.logo}
                name={active.companyName}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{active.companyName}</p>
                <p className="truncate text-[11px] text-zinc-500">
                  {active.contactName || active.exhibitor?.name} ·{' '}
                  {active.contactEmail || active.exhibitor?.email}
                </p>
              </div>
              <Badge tone={active.status} dot />
            </div>

            <div className="grid gap-2 text-[11px] sm:grid-cols-2">
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <p className="text-zinc-500">Expo dates</p>
                <p className="mt-0.5 text-zinc-200">
                  {fmtDate(active.expo?.startDate, 'MMM d')} –{' '}
                  {fmtDate(active.expo?.endDate, 'MMM d, yyyy')}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2">
                <p className="text-zinc-500">Website</p>
                <p className="mt-0.5 truncate text-zinc-200">{active.website || 'Not provided'}</p>
              </div>
            </div>

            <Field label="Decision" htmlFor="decision">
              <Select
                id="decision"
                value={decision}
                onChange={(event) => setDecision(event.target.value)}
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
                <option value="pending">Return to pending</option>
              </Select>
            </Field>

            {decision === 'approved' && (
              <Field
                label="Assign booth"
                htmlFor="booth"
                hint="Optional — choose a booth to allocate immediately."
              >
                <Select id="booth" value={boothId} onChange={(event) => setBoothId(event.target.value)}>
                  <option value="">No booth yet</option>
                  {availableBooths.map((booth) => (
                    <option key={booth._id} value={booth._id}>
                      {booth.code} · {booth.hall} · {booth.size} · {booth.status}
                    </option>
                  ))}
                </Select>
              </Field>
            )}

            {decision === 'approved' && boothId && (
              <p className="rounded-lg border border-violet-400/20 bg-violet-500/[0.07] px-3 py-2 text-[11px] text-violet-200">
                <Store className="mr-1 inline h-3 w-3" />
                The booth will switch to allocated and the exhibitor is notified instantly.
              </p>
            )}

            <Field
              label="Note to exhibitor"
              htmlFor="review-note"
              hint="Included in the notification they receive."
            >
              <Textarea
                id="review-note"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Welcome aboard — your booth is near the main stage."
              />
            </Field>

            <AnimatePresence>
              {active.documents?.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    Documents
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {active.documents.map((document) => (
                      <a
                        key={document}
                        href={document}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-zinc-300 transition hover:border-violet-400/30 hover:text-white"
                      >
                        <FileText className="h-3 w-3" /> {document.split('/').pop()}
                      </a>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {active.requestedBooth && (
              <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                <MapPin className="h-3 w-3" />
                Requested {active.requestedBooth.code} in {active.requestedBooth.hall}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
