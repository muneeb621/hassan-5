import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Quote, Sparkles, Star } from 'lucide-react';
import Logo from '../ui/Logo';
import Avatar from '../ui/Avatar';

const bullets = [
  'Live floor plans that update for every visitor',
  'One-click exhibitor approvals and booth assignment',
  'Agendas, tickets and notifications in real time',
];

const highlights = [
  { value: '12.4k', label: 'attendees onboard' },
  { value: '4.9/5', label: 'experience rating' },
  { value: '38', label: 'cities' },
];

export default function AuthLayout({ title, subtitle, children, footer, backTo = '/' }) {
  return (
    <div className="relative min-h-screen">
      <div className="glow-orb -left-40 top-0 h-[420px] w-[420px] bg-violet-600/20" />
      <div className="glow-orb -right-32 bottom-0 h-[380px] w-[380px] bg-cyan-500/10" />

      <div className="relative grid min-h-screen lg:grid-cols-[1.02fr_0.98fr]">
        {/* Form side */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-5 py-6 sm:px-10">
            <Logo />
            <Link
              to={backTo}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to site
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-10">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[440px]"
            >
              {title && (
                <div className="mb-8">
                  <span className="eyebrow">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    EventSphere access
                  </span>
                  <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-[34px]">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{subtitle}</p>
                  )}
                </div>
              )}

              {children}

              {footer && <div className="mt-7 text-center text-sm text-zinc-500">{footer}</div>}
            </motion.div>
          </div>
        </div>

        {/* Visual side */}
        <div className="relative hidden overflow-hidden border-l border-white/[0.07] bg-ink-900/40 lg:block">
          <div className="dot-pattern absolute inset-0 opacity-30" />
          <div className="glow-orb left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 bg-violet-500/25" />
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-cyan-400/10" />

          <div className="relative flex h-full flex-col justify-between p-12">
            <div className="flex justify-end gap-1 text-amber-300">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="h-4 w-4 fill-current" />
              ))}
            </div>

            <div className="mx-auto max-w-md">
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="glass-strong rounded-3xl p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="chip text-[10px]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" /> Live
                    floor
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                    Hall A
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-5 gap-1.5">
                  {[
                    'bg-violet-500/70',
                    'bg-emerald-400/40',
                    'bg-emerald-400/40',
                    'bg-white/10',
                    'bg-amber-400/40',
                    'bg-emerald-400/40',
                    'bg-violet-500/70',
                    'bg-white/10',
                    'bg-emerald-400/40',
                    'bg-emerald-400/40',
                    'bg-white/10',
                    'bg-amber-400/40',
                    'bg-emerald-400/40',
                    'bg-violet-500/70',
                    'bg-emerald-400/40',
                  ].map((tone, index) => (
                    <span key={index} className={`aspect-square rounded-md ${tone}`} />
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-ink-950/40 px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] font-semibold text-white">Booth A-01 · Nova Robotics</p>
                    <p className="text-[10px] text-zinc-500">Atlas Arm v3 demo · 2:00 PM</p>
                  </div>
                  <Avatar src="https://i.pravatar.cc/100?img=32" name="Lena Park" size="xs" />
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="glass-strong mt-5 ml-auto w-[86%] rounded-2xl p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-white">Application approved</p>
                    <p className="text-[10px] text-zinc-500">Booth B-12 reserved in real time</p>
                  </div>
                </div>
              </motion.div>
            </div>

            <div>
              <Quote className="h-6 w-6 text-violet-400/60" />
              <p className="mt-3 max-w-md text-balance font-display text-xl font-medium leading-snug text-zinc-100">
                “It replaced four tools and a group chat. For the first time, the whole show moved
                in one place.”
              </p>
              <div className="mt-4 flex items-center gap-3">
                <Avatar src="https://i.pravatar.cc/100?img=44" name="Priya Raman" size="sm" />
                <div>
                  <p className="text-xs font-semibold text-white">Priya Raman</p>
                  <p className="text-[11px] text-zinc-500">Head of Experience, Lumen Events</p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {highlights.map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
                    <p className="font-display text-lg font-semibold text-white">{item.value}</p>
                    <p className="text-[10px] text-zinc-500">{item.label}</p>
                  </div>
                ))}
              </div>

              <ul className="mt-7 space-y-2.5">
                {bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2 text-[12px] text-zinc-400">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
