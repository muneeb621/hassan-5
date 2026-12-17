import { useEffect, useState } from 'react';
import {
  Bug,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  MessageSquareHeart,
  Search,
  Star,
  ThumbsUp,
  TriangleAlert,
  LifeBuoy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EmptyState from '../../components/ui/EmptyState';
import { Select, Textarea } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, humanize, relativeTime } from '../../lib/utils';

const categoryIcon = {
  general: MessageSquareHeart,
  bug: Bug,
  feature: Lightbulb,
  complaint: TriangleAlert,
  compliment: ThumbsUp,
};

const statusFilters = ['', 'new', 'reviewing', 'resolved'];
const categoryFilters = ['', 'general', 'bug', 'feature', 'complaint', 'compliment'];

export default function Feedback() {
  const [items, setItems] = useState([]);
  const [openCount, setOpenCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [search] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');

  const load = () => {
    setLoading(true);
    const params = { limit: 30 };
    if (status) params.status = status;
    if (category) params.category = category;
    api
      .get('/feedback', { params })
      .then((response) => {
        setItems(response.data.data.items);
        setOpenCount(response.data.data.openCount);
      })
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [status, category]);

  const update = async (feedback, nextStatus) => {
    setBusy(feedback._id);
    try {
      const { data } = await api.patch(`/feedback/${feedback._id}`, {
        status: nextStatus,
        adminNote: note || feedback.adminNote || undefined,
      });
      setItems((previous) =>
        previous.map((item) => (item._id === feedback._id ? { ...item, ...data.data.feedback } : item)),
      );
      toast.success(`Marked as ${nextStatus}`);
      setNote('');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const toggle = (feedback) => {
    setExpanded((current) => (current === feedback._id ? null : feedback._id));
    setNote(feedback.adminNote || '');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Feedback inbox"
        title="Listen, respond, improve."
        description={`${openCount} open ${openCount === 1 ? 'conversation' : 'conversations'} from across the platform.`}
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-400">
            <LifeBuoy className="h-3.5 w-3.5 text-violet-300" />
            Support triage
          </span>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1">
          {statusFilters.map((value) => (
            <button
              key={value || 'all'}
              type="button"
              onClick={() => setStatus(value)}
              className={cn(
                'rounded-lg px-3 py-2 text-xs font-medium capitalize transition',
                status === value
                  ? 'bg-white/[0.09] text-white'
                  : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200',
              )}
            >
              {value || 'All'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-wider text-zinc-600">Category</span>
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-9 w-[170px] py-0 text-[11px]"
            aria-label="Filter by category"
          >
            {categoryFilters.map((value) => (
              <option key={value || 'all'} value={value}>
                {value ? humanize(value) : 'All categories'}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title="No feedback in this view"
          description="Switch the status filter, or wait for the next note from your community."
        />
      ) : (
        <div className="space-y-3">
          {items.map((feedback) => {
            const Icon = categoryIcon[feedback.category] || MessageSquareHeart;
            const isOpen = expanded === feedback._id;
            return (
              <article key={feedback._id} className="glass overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => toggle(feedback)}
                  className="flex w-full items-start gap-3 p-4 text-left transition hover:bg-white/[0.02] sm:p-5"
                  aria-expanded={isOpen}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-violet-500/15 to-cyan-400/10 text-violet-300">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-[14px] font-semibold text-white">
                        {feedback.subject}
                      </h2>
                      <Badge tone={feedback.status} dot />
                      <span className="chip text-[10px]">{humanize(feedback.category)}</span>
                      {feedback.rating && (
                        <span className="inline-flex items-center gap-0.5 text-amber-300">
                          {Array.from({ length: feedback.rating }).map((_, index) => (
                            <Star key={index} className="h-3 w-3 fill-current" />
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-zinc-400">
                      {feedback.message}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[10px] text-zinc-600">
                      {feedback.user && (
                        <>
                          <Avatar
                            src={feedback.user.avatar}
                            name={feedback.user.name}
                            size="xs"
                          />
                          <span className="text-zinc-500">{feedback.user.name}</span>
                          <span>·</span>
                          <span>{feedback.user.email}</span>
                          <span>·</span>
                        </>
                      )}
                      <span>{relativeTime(feedback.createdAt)}</span>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      'mt-1 h-4 w-4 shrink-0 text-zinc-500 transition',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-white/[0.06] bg-ink-950/30 px-4 py-4 sm:px-5">
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-zinc-300">
                      {feedback.message}
                    </p>

                    {feedback.adminNote && (
                      <p className="mt-3 rounded-lg border border-violet-400/20 bg-violet-500/[0.07] px-3 py-2 text-[11px] text-violet-200">
                        <span className="font-semibold">Internal note:</span> {feedback.adminNote}
                      </p>
                    )}

                    <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
                      <Textarea
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        rows={2}
                        placeholder="Add an internal note or a resolution summary…"
                        aria-label="Internal note"
                      />
                      <div className="flex flex-wrap items-start gap-2">
                        <Button
                          size="sm"
                          variant={feedback.status === 'reviewing' ? 'primary' : 'secondary'}
                          loading={busy === feedback._id}
                          onClick={() => update(feedback, 'reviewing')}
                        >
                          Reviewing
                        </Button>
                        <Button
                          size="sm"
                          variant="success"
                          icon={CheckCircle2}
                          loading={busy === feedback._id}
                          onClick={() => update(feedback, 'resolved')}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
