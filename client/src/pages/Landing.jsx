import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Building2,
  CalendarDays,
  CheckCircle2,
  Globe2,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  Play,
  Quote,
  Radio,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import api from '../lib/api';
import ExpoCard from '../components/ExpoCard';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import { SkeletonCard } from '../components/ui/Skeleton';

const logos = [
  'Nova Robotics',
  'Lumen AI',
  'Aether Mobility',
  'Orbit Finance',
  'Verdant Grid',
  'Pixel Forge',
  'Stratos Cloud',
  'Northwind Health',
];

const stats = [
  { value: '120k+', label: 'meaningful connections' },
  { value: '38', label: 'cities, one platform' },
  { value: '4.9/5', label: 'organizer satisfaction' },
  { value: '99.9%', label: 'uptime during live events' },
];

const features = [
  {
    icon: LayoutGrid,
    title: 'Live floor plans',
    body: 'Drag-free booth design, instant availability and reservations that update in real time for every visitor.',
    className: 'md:col-span-2',
    visual: 'floor',
  },
  {
    icon: ScanLine,
    title: 'Applications that move',
    body: 'Exhibitors apply with documents and booth preferences. Organizers approve in one click.',
  },
  {
    icon: CalendarDays,
    title: 'Schedules that stay true',
    body: 'Sessions, speakers, rooms and registrations — always the current version, everywhere.',
  },
  {
    icon: BarChart3,
    title: 'Analytics with a pulse',
    body: 'Booth traffic, session popularity and registration curves, computed as the event unfolds.',
    className: 'md:col-span-2',
    visual: 'chart',
  },
  {
    icon: MessagesSquare,
    title: 'Conversations built in',
    body: 'Attendees meet exhibitors, exhibitors meet neighbors, organizers stay in the loop.',
  },
  {
    icon: BellRing,
    title: 'Signal, not noise',
    body: 'Bookmarks, approvals and room changes arrive as precise, actionable notifications.',
  },
];

const personas = [
  {
    icon: Sparkles,
    title: 'For organizers',
    tagline: 'Run the whole show from one calm studio.',
    points: ['Create expos & floor plans', 'Approve exhibitors', 'Live occupancy & revenue', 'Schedule control'],
    accent: 'from-violet-500/25 to-indigo-500/5',
  },
  {
    icon: Building2,
    title: 'For exhibitors',
    tagline: 'Turn a booth into a pipeline.',
    points: ['Apply with documents', 'Pick a booth on the plan', 'Showcase products & staff', 'Chat with organizers'],
    accent: 'from-cyan-400/25 to-sky-500/5',
  },
  {
    icon: Users,
    title: 'For attendees',
    tagline: 'A conference companion that keeps up.',
    points: ['Find expos & exhibitors', 'Reserve sessions', 'Build a personal agenda', 'Meet the right people'],
    accent: 'from-fuchsia-500/25 to-pink-500/5',
  },
];

const testimonial = {
  quote:
    'EventSphere replaced four tools and a group chat. Our exhibitors picked booths themselves, and for the first time ever we watched occupancy, session demand and leads move in real time.',
  name: 'Priya Raman',
  role: 'Head of Experience, Lumen Events',
  avatar: 'https://i.pravatar.cc/300?img=44',
};

export default function Landing() {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/expos?limit=3')
      .then((response) => {
        if (active) setExpos(response.data.data.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-40">
        <div className="glow-orb -left-32 top-20 h-[420px] w-[420px] bg-violet-600/25" />
        <div className="glow-orb -right-20 top-8 h-[360px] w-[360px] bg-cyan-500/15" />
        <div className="section-shell relative grid items-center gap-14 lg:grid-cols-[1.06fr_0.94fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="eyebrow">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              The operating system for modern expos
            </span>

            <h1 className="mt-6 text-balance font-display text-[42px] font-semibold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-[68px]">
              Every expo.
              <br />
              <span className="accent-text">One living universe.</span>
            </h1>

            <p className="mt-6 max-w-xl text-balance text-[15px] leading-relaxed text-zinc-400 sm:text-base">
              Discover experiences, reserve a booth on a live floor plan, build an agenda that
              actually updates, and talk to the people who matter — all in one beautifully fast
              platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/register" size="lg" icon={Sparkles}>
                Create your account
              </Button>
              <Button as={Link} to="/expos" variant="secondary" size="lg">
                Explore live expos <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <div className="flex -space-x-2.5">
                {[32, 44, 25, 12, 47].map((id) => (
                  <Avatar
                    key={id}
                    src={`https://i.pravatar.cc/100?img=${id}`}
                    name={`Guest ${id}`}
                    size="sm"
                    className="ring-2 ring-ink-950"
                  />
                ))}
              </div>
              <div className="text-xs leading-relaxed text-zinc-500">
                <span className="font-semibold text-zinc-200">12,400+ attendees</span> already
                building their next expo
                <div className="mt-1 flex items-center gap-1 text-amber-300">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3 w-3 fill-current" />
                  ))}
                  <span className="ml-1 text-zinc-500">4.9 average experience rating</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Hero composition */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[540px]"
          >
            <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-br from-violet-500/20 via-transparent to-cyan-400/10 blur-2xl" />
            <div className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 animate-spin-slow rounded-full border border-dashed border-white/[0.06]" />
            <div className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05]" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/[0.12] bg-ink-800/70 p-2 shadow-float backdrop-blur-2xl">
              <div className="relative overflow-hidden rounded-[22px]">
                <img
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80"
                  alt="Nova Future Expo hall"
                  className="h-[330px] w-full object-cover sm:h-[380px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> LIVE NOW
                  </span>
                  <span className="rounded-full border border-white/20 bg-ink-950/50 px-2.5 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">
                    San Francisco
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-violet-200">
                    Feb 12–14 · Pier 27
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                    Nova Future Expo
                  </h3>
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-white/15 bg-ink-950/50 px-3 py-2 backdrop-blur">
                    <div className="flex items-center gap-2">
                      <Avatar src="https://i.pravatar.cc/100?img=32" name="Lena Park" size="xs" />
                      <div>
                        <p className="text-[10px] font-medium text-white">Booth A-01 · Nova Robotics</p>
                        <p className="text-[9px] text-zinc-400">Atlas Arm v3 demo at 2:00 PM</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-strong absolute -left-6 bottom-16 hidden w-[190px] rounded-2xl p-3.5 sm:block"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Floor plan
                </span>
                <Radio className="h-3.5 w-3.5 text-emerald-300" />
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-1">
                {['bg-violet-500/60', 'bg-emerald-400/40', 'bg-emerald-400/40', 'bg-white/10', 'bg-violet-500/60', 'bg-emerald-400/40', 'bg-white/10', 'bg-amber-400/40'].map(
                  (tone, index) => (
                    <span key={index} className={`h-5 rounded ${tone}`} />
                  ),
                )}
              </div>
              <p className="mt-2 text-[9px] text-zinc-500">42 of 60 booths reserved</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-strong absolute -right-4 top-10 hidden w-[210px] rounded-2xl p-3.5 sm:block"
            >
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-white">Booth approved</p>
                  <p className="text-[9px] text-zinc-500">Nova Robotics · A-01</p>
                </div>
              </div>
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
              </div>
              <p className="mt-1.5 text-[9px] text-zinc-500">78% of floor plan allocated</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="glass-strong absolute -right-2 -bottom-4 hidden items-center gap-2 rounded-2xl px-3 py-2.5 sm:flex"
            >
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-500/20 text-violet-300">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold text-white">Real-time updates</p>
                <p className="text-[9px] text-zinc-500">0.8s average sync</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* LOGO MARQUEE */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] py-6">
        <p className="mb-4 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-600">
          Powering exhibitor experiences for
        </p>
        <div className="mask-fade-x overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-12 pr-12">
            {[...logos, ...logos].map((logo, index) => (
              <span
                key={`${logo}-${index}`}
                className="whitespace-nowrap font-display text-sm font-medium text-zinc-600 transition hover:text-zinc-300"
              >
                {logo}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="section-shell py-16">
        <div className="glass grid grid-cols-2 gap-y-8 rounded-3xl px-6 py-8 md:grid-cols-4 md:px-10">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={
                index !== stats.length - 1
                  ? 'md:border-r md:border-white/[0.07] md:px-6'
                  : 'md:px-6'
              }
            >
              <p className="font-display text-3xl font-semibold text-white sm:text-4xl">{stat.value}</p>
              <p className="mt-1.5 text-xs text-zinc-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED EXPOS */}
      <section className="section-shell pb-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Curated for you</span>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
              The rooms to be in <span className="accent-text">right now.</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm text-zinc-400">
              Hand-picked expos with live floor plans, current schedules and exhibitors worth
              meeting.
            </p>
          </div>
          <Button as={Link} to="/expos" variant="secondary" size="sm">
            Browse all expos <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && [0, 1, 2].map((item) => <SkeletonCard key={item} />)}
          {!loading && expos.map((expo) => <ExpoCard key={expo._id} expo={expo} />)}
          {!loading && expos.length === 0 && (
            <div className="glass col-span-full rounded-2xl px-6 py-12 text-center">
              <CalendarDays className="mx-auto h-7 w-7 text-zinc-600" />
              <p className="mt-3 text-sm text-zinc-400">New expos are being curated. Check back soon.</p>
            </div>
          )}
        </div>
      </section>

      {/* WHY / BENTO */}
      <section id="why" className="relative border-y border-white/[0.06] bg-ink-900/40 py-20">
        <div className="glow-orb right-0 top-20 h-72 w-72 bg-violet-600/15" />
        <div className="section-shell relative">
          <div className="max-w-2xl">
            <span className="eyebrow">Why teams switch</span>
            <h2 className="mt-4 text-balance text-3xl font-semibold sm:text-4xl">
              Not another event page.
              <br />
              <span className="accent-text">An event nervous system.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Every booth, session, application and message lives in one connected system. Change
              something once — the floor plan, agenda, notifications and analytics all follow.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group glass relative overflow-hidden rounded-2xl p-6 transition hover:border-white/20 hover:bg-white/[0.055] ${feature.className || ''}`}
              >
                {feature.visual === 'floor' && (
                  <div className="pointer-events-none absolute -right-6 top-4 hidden w-52 rotate-6 grid-cols-4 gap-1 opacity-60 transition group-hover:opacity-100 sm:grid">
                    {['bg-violet-500/50', 'bg-emerald-400/30', 'bg-white/10', 'bg-emerald-400/30', 'bg-emerald-400/30', 'bg-violet-500/50', 'bg-amber-400/30', 'bg-white/10', 'bg-white/10', 'bg-emerald-400/30', 'bg-violet-500/50', 'bg-emerald-400/30'].map(
                      (tone, index) => (
                        <span key={index} className={`h-7 rounded ${tone}`} />
                      ),
                    )}
                  </div>
                )}
                {feature.visual === 'chart' && (
                  <div className="pointer-events-none absolute bottom-0 right-0 hidden items-end gap-1.5 px-5 pb-4 opacity-60 sm:flex">
                    {[35, 55, 42, 78, 64, 92, 70, 84].map((height, index) => (
                      <span
                        key={index}
                        className="w-3 rounded-t bg-gradient-to-t from-violet-500/60 to-cyan-400/60"
                        style={{ height: `${height}px` }}
                      />
                    ))}
                  </div>
                )}
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] text-violet-300">
                  <feature.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 max-w-md text-[13px] leading-relaxed text-zinc-400">
                  {feature.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONAS */}
      <section id="story" className="section-shell py-20">
        <div className="text-center">
          <span className="eyebrow">Built for every side of the room</span>
          <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
            Three roles. <span className="accent-text">One shared truth.</span>
          </h2>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {personas.map((persona) => (
            <div
              key={persona.title}
              className="group glass relative overflow-hidden rounded-2xl p-6 transition hover:border-white/20"
            >
              <div className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${persona.accent} opacity-60`} />
              <div className="relative">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-ink-800/80 text-white">
                  <persona.icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-white">{persona.title}</h3>
                <p className="mt-1 text-sm text-zinc-400">{persona.tagline}</p>
                <ul className="mt-5 space-y-2.5">
                  {persona.points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-[13px] text-zinc-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition group-hover:text-violet-200"
                >
                  Get started <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="section-shell pb-20">
        <div className="glass relative overflow-hidden rounded-3xl px-6 py-12 sm:px-12 sm:py-16">
          <div className="glow-orb -left-10 top-0 h-56 w-56 bg-violet-600/25" />
          <Quote className="relative h-8 w-8 text-violet-400/60" />
          <blockquote className="relative mt-6 max-w-4xl text-balance font-display text-2xl font-medium leading-snug text-zinc-100 sm:text-3xl">
            “{testimonial.quote}”
          </blockquote>
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <Avatar src={testimonial.avatar} name={testimonial.name} size="md" ring />
              <div>
                <p className="text-sm font-semibold text-white">{testimonial.name}</p>
                <p className="text-xs text-zinc-500">{testimonial.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-zinc-600" /> 14 countries
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-zinc-600" /> GDPR-ready
              </span>
              <span className="hidden items-center gap-2 sm:inline-flex">
                <Play className="h-4 w-4 text-zinc-600" /> 3-min tour
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-shell pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/25 via-indigo-600/10 to-cyan-500/10 px-6 py-14 text-center sm:px-12">
          <div className="dot-pattern absolute inset-0 opacity-40" />
          <div className="glow-orb left-1/3 top-0 h-64 w-64 bg-violet-500/30" />
          <div className="relative">
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Your next expo starts here
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-balance font-display text-3xl font-semibold sm:text-5xl">
              Make the room feel <span className="accent-text">alive.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400">
              Join organizers, exhibitors and attendees already running their events on
              EventSphere. Free to explore, ready in minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button as={Link} to="/register" size="lg" icon={Sparkles}>
                Start for free
              </Button>
              <Button as={Link} to="/expos" variant="secondary" size="lg">
                Browse expos <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-5 text-[11px] text-zinc-500">
              <MapPin className="mr-1 inline h-3 w-3" />
              38 cities · 4 roles · real-time by default
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
