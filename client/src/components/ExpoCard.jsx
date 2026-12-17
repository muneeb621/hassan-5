import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react';
import Badge from './ui/Badge';
import { cn, fmtDate } from '../lib/utils';

export default function ExpoCard({ expo, className }) {
  const [imageFailed, setImageFailed] = useState(false);
  const cover = expo.coverImage && !imageFailed ? expo.coverImage : null;

  return (
    <Link
      to={`/expos/${expo.slug}`}
      className={cn(
        'group glass card-hover relative flex flex-col overflow-hidden rounded-2xl',
        className,
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        {cover ? (
          <img
            src={cover}
            alt={expo.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="dot-pattern h-full w-full bg-gradient-to-br from-violet-600/30 via-indigo-700/20 to-cyan-500/15" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-ink-950/5" />

        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <Badge tone={expo.status} dot />
          <span className="rounded-full border border-white/15 bg-ink-950/50 px-2.5 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">
            {expo.theme}
          </span>
        </div>

        <div className="absolute inset-x-4 bottom-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
            <CalendarDays className="h-3 w-3" />
            {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d, yyyy')}
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-white">
            {expo.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <p className="line-clamp-2 min-h-[40px] text-[13px] leading-relaxed text-zinc-400">
          {expo.tagline || expo.description || 'A new gathering is taking shape.'}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
          <MapPin className="h-3.5 w-3.5 text-zinc-600" />
          {[expo.venue?.city, expo.venue?.country].filter(Boolean).join(', ') || 'Location TBA'}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5 text-xs">
          <div className="flex items-center gap-3 text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-zinc-600" />
              {expo.registrationCount ?? 0} going
            </span>
            {expo.boothCount > 0 && (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <span className="h-1 w-1 rounded-full bg-zinc-600" />
                {expo.exhibitorCount ?? 0} exhibitors
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-medium text-violet-300 transition group-hover:text-violet-200">
            Explore <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
