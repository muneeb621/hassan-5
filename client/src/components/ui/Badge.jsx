import { cn, humanize, toneFor } from '../../lib/utils';

export default function Badge({ tone, dot = false, children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        toneFor(tone),
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children || humanize(tone)}
    </span>
  );
}
