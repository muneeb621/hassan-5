import { cn } from '../../lib/utils';

export function Spinner({ className }) {
  return (
    <span
      className={cn(
        'inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white',
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function PageLoader({ label = 'Loading your workspace…', className }) {
  return (
    <div className={cn('flex min-h-[55vh] flex-col items-center justify-center gap-4', className)}>
      <div className="relative grid h-16 w-16 place-items-center">
        <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-violet-400/40" />
        <span className="absolute inset-2 animate-pulse-glow rounded-full bg-violet-500/20 blur-md" />
        <span className="relative h-4 w-4 rounded-full border-2 border-white/80 border-t-violet-400" />
      </div>
      <p className="text-sm text-zinc-500">{label}</p>
    </div>
  );
}

export function InlineLoader({ label = 'Loading…' }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-zinc-400">
      <Spinner className="h-3.5 w-3.5" /> {label}
    </span>
  );
}
