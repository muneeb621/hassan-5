import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Clock3,
  Compass,
  LifeBuoy,
  MessageCircleQuestion,
  MessagesSquare,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { Field, Input, Select, Textarea } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { FEEDBACK_CATEGORIES } from '../../lib/constants';
import { cn, fmtDate, relativeTime } from '../../lib/utils';

const quickHelp = [
  {
    icon: BookOpen,
    title: 'Getting started',
    copy: 'Set up your profile, grab a ticket and build your first agenda in minutes.',
    link: '/expos',
    action: 'Browse expos',
  },
  {
    icon: MessagesSquare,
    title: 'Talk to an exhibitor',
    copy: 'Open any exhibitor profile and start a live conversation — replies land in your inbox.',
    link: '/exhibitors',
    action: 'Find exhibitors',
  },
  {
    icon: Bug,
    title: 'Something broken?',
    copy: 'Send us the details below with a screenshot link and we will chase it down fast.',
    action: 'Use the form',
  },
];

export default function Support() {
  const { user } = useAuth();
  const [form, setForm] = useState({ category: 'general', subject: '', message: '', rating: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .get('/feedback/mine')
      .then((response) => setItems(response.data.data.feedback))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const openCount = useMemo(
    () => items.filter((item) => item.status !== 'resolved').length,
    [items],
  );

  const submit = async (event) => {
    event.preventDefault();
    if (form.subject.trim().length < 3) {
      toast.error('Give your note a short subject.');
      return;
    }
    if (form.message.trim().length < 10) {
      toast.error('Add a little more detail so we can help properly.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/feedback', {
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
        rating: form.rating || null,
      });
      setItems((previous) => [data.data.feedback, ...previous]);
      setForm({ category: 'general', subject: '', message: '', rating: 0 });
      setJustSubmitted(true);
      toast.success('Message sent — the team is on it.');
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Support & feedback"
        title="We are right here with you."
        description="Questions, ideas, bugs or a compliment — every note reaches the EventSphere team and lands in your history below."
        actions={
          <Button as={Link} to="/expos" variant="secondary" icon={Compass}>
            Explore expos
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {quickHelp.map((item) => (
          <div key={item.title} className="glass group rounded-2xl p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-300">
              <item.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <h2 className="mt-3 text-sm font-semibold text-white">{item.title}</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{item.copy}</p>
            {item.link ? (
              <Link
                to={item.link}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-300 hover:text-violet-200"
              >
                {item.action} <ArrowUpRight className="h-3 w-3" />
              </Link>
            ) : (
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
                {item.action}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <section className="glass relative overflow-hidden rounded-2xl p-5 sm:p-6">
            <div className="glow-orb -right-10 -top-12 h-36 w-36 bg-violet-500/20" />
            <div className="relative flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                <LifeBuoy className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-white">Send us a message</h2>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Signed in as {user?.name} · {user?.email}
                </p>
              </div>
            </div>

            <form onSubmit={submit} className="relative mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="What is this about?" htmlFor="feedback-category">
                  <Select
                    id="feedback-category"
                    value={form.category}
                    onChange={(event) => set('category', event.target.value)}
                  >
                    {FEEDBACK_CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Subject" htmlFor="feedback-subject">
                  <Input
                    id="feedback-subject"
                    required
                    minLength={3}
                    maxLength={160}
                    value={form.subject}
                    onChange={(event) => set('subject', event.target.value)}
                    placeholder="Short and clear"
                  />
                </Field>
              </div>

              <Field
                label="Message"
                htmlFor="feedback-message"
                hint={`${form.message.length}/3000 characters · the more detail, the faster we can help.`}
              >
                <Textarea
                  id="feedback-message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={5}
                  value={form.message}
                  onChange={(event) => set('message', event.target.value)}
                  placeholder="What happened, what you expected, and anything that would help us reproduce it…"
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                <div>
                  <p className="text-[12px] font-medium text-zinc-200">How is your experience?</p>
                  <p className="text-[10px] text-zinc-500">Optional — it helps us prioritise.</p>
                </div>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Experience rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={form.rating === value}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      onClick={() => set('rating', form.rating === value ? 0 : value)}
                      className="rounded-md p-0.5 transition hover:scale-110"
                    >
                      <Star
                        className={cn(
                          'h-5 w-5 transition',
                          value <= form.rating
                            ? 'fill-amber-300 text-amber-300'
                            : 'text-zinc-600 hover:text-zinc-400',
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <p className="hidden items-center gap-1.5 text-[10px] text-zinc-600 sm:flex">
                  <Clock3 className="h-3 w-3" /> Typical reply within one business day
                </p>
                <Button type="submit" loading={submitting} icon={Send}>
                  Send message
                </Button>
              </div>
            </form>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Your feedback history</h2>
                <p className="text-[11px] text-zinc-500">
                  {items.length} note{items.length === 1 ? '' : 's'} · {openCount} open
                </p>
              </div>
              {justSubmitted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Received
                </span>
              )}
            </div>

            {loading ? (
              <SkeletonRows rows={3} />
            ) : items.length === 0 ? (
              <EmptyState
                icon={MessageCircleQuestion}
                title="No notes yet"
                description="Anything you send through the form above will appear here, with its status and our reply."
              />
            ) : (
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.article
                      key={item._id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass rounded-2xl p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={item.status} dot />
                        <span className="chip text-[10px] capitalize">
                          {item.category || 'general'}
                        </span>
                        {item.rating && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-300">
                            {Array.from({ length: item.rating }).map((_, index) => (
                              <Star key={index} className="h-2.5 w-2.5 fill-current" />
                            ))}
                          </span>
                        )}
                        <span className="ml-auto text-[10px] text-zinc-600">
                          {relativeTime(item.createdAt)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-[13px] font-semibold text-white">{item.subject}</h3>
                      <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">{item.message}</p>
                      {item.adminNote && (
                        <div className="mt-3 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] px-3.5 py-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                            Team reply
                          </p>
                          <p className="mt-1 text-[11px] leading-relaxed text-violet-100/80">
                            {item.adminNote}
                          </p>
                        </div>
                      )}
                      <p className="mt-2 text-[9px] text-zinc-600">
                        Sent {fmtDate(item.createdAt, 'MMM d, yyyy · h:mm a')}
                      </p>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-400/12 text-cyan-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold text-white">Fast answers</h3>
            </div>
            <dl className="mt-4 space-y-4">
              {[
                {
                  q: 'How do I get a ticket?',
                  a: 'Open any expo and press “Register” on the overview tab. Your ticket appears in Agenda instantly.',
                },
                {
                  q: 'Can I change my booth?',
                  a: 'While an application is pending you can withdraw and reapply. Once approved, message the organizer to move stands.',
                },
                {
                  q: 'Where do messages live?',
                  a: 'Every conversation is under Messages in your workspace, with live typing and delivery.',
                },
                {
                  q: 'How do I become an exhibitor?',
                  a: 'Register as an exhibitor or update your role from Settings, then apply to an expo from its page.',
                },
              ].map((item) => (
                <div key={item.q}>
                  <dt className="text-[12px] font-medium text-zinc-200">{item.q}</dt>
                  <dd className="mt-1 text-[11px] leading-relaxed text-zinc-500">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-cyan-400/[0.04] p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <ThumbsUp className="h-4 w-4 text-violet-300" /> A note from the team
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
              EventSphere is built with event organizers in the room. If something feels slow,
              confusing or missing, tell us — it genuinely shapes the next release.
            </p>
          </div>

          <div className="glass rounded-2xl p-5 text-[11px]">
            <h3 className="text-sm font-semibold text-white">Reach us directly</h3>
            <div className="mt-3 space-y-2.5">
              <p className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Email</span>
                <a
                  href="mailto:hello@eventsphere.io"
                  className="font-medium text-violet-300 hover:text-violet-200"
                >
                  hello@eventsphere.io
                </a>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Live chat</span>
                <Link to="/app/messages" className="font-medium text-violet-300 hover:text-violet-200">
                  Open inbox
                </Link>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">Hours</span>
                <span className="text-zinc-300">Mon–Fri · 9:00–18:00</span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
