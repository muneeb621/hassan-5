import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

const accents = {
  violet: 'from-violet-500/20 to-indigo-500/5 text-violet-300 border-violet-400/20',
  cyan: 'from-cyan-400/20 to-sky-500/5 text-cyan-300 border-cyan-400/20',
  emerald: 'from-emerald-400/20 to-teal-500/5 text-emerald-300 border-emerald-400/20',
  amber: 'from-amber-400/20 to-orange-500/5 text-amber-300 border-amber-400/20',
  fuchsia: 'from-fuchsia-400/20 to-pink-500/5 text-fuchsia-300 border-fuchsia-400/20',
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  accent = 'violet',
  className,
}) {
  return (
    <div className={cn('glass group relative overflow-hidden rounded-2xl p-5', className)}>
      <div className="absolute inset-0 bg-card-sheen opacity-40" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            {label}
          </p>
          <p className="mt-3 font-display text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            className={cn(
              'grid h-10 w-10 place-items-center rounded-xl border bg-gradient-to-br',
              accents[accent],
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </span>
        )}
      </div>
      <div className="relative mt-3 flex items-center gap-2 text-xs">
        {typeof trend === 'number' && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium',
              trend >= 0 ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300',
            )}
          >
            {trend >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(trend)}%
          </span>
        )}
        {hint && <span className="text-zinc-500">{hint}</span>}
      </div>
    </div>
  );
}
