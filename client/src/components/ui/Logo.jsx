import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

export default function Logo({ to = '/', compact = false, className }) {
  return (
    <Link
      to={to}
      className={cn('group inline-flex items-center gap-2.5', className)}
      aria-label="EventSphere home"
    >
      <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 shadow-glow transition group-hover:brightness-110">
        <span className="absolute inset-0 bg-noise opacity-60" />
        <span className="relative h-4 w-4 rounded-full border-[1.5px] border-white/85" />
        <span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,.9)]" />
      </span>
      {!compact && (
        <span className="font-display text-[17px] font-semibold tracking-tight text-white">
          Event<span className="text-violet-300">Sphere</span>
        </span>
      )}
    </Link>
  );
}
