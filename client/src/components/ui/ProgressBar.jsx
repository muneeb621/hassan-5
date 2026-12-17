import { cn } from '../../lib/utils';

const tones = {
  violet: 'from-violet-500 to-indigo-400',
  cyan: 'from-cyan-400 to-sky-400',
  emerald: 'from-emerald-400 to-teal-400',
  amber: 'from-amber-400 to-orange-400',
  fuchsia: 'from-fuchsia-400 to-pink-400',
};

export default function ProgressBar({ value = 0, tone = 'violet', className, showLabel = false }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className={cn('w-full', className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700', tones[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && <p className="mt-1.5 text-right text-[11px] text-zinc-500">{clamped}%</p>}
    </div>
  );
}
