import {
  Bookmark,
  BookmarkCheck,
  CalendarCheck,
  Clock,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import Button from './ui/Button';
import { cn, fmtTime, money } from '../lib/utils';

export default function SessionCard({
  session,
  onRegister,
  onBookmark,
  onCancel,
  busy = false,
  showActions = true,
  className,
  ticketHref,
}) {
  const registered = session.isRegistered;
  const bookmarked = session.isBookmarked;
  const seatsLeft = Math.max(0, (session.capacity || 0) - (session.registrationCount || 0));
  const fill = session.capacity
    ? Math.round(((session.registrationCount || 0) / session.capacity) * 100)
    : 0;

  return (
    <article
      className={cn(
        'glass group relative overflow-hidden rounded-2xl p-5 transition hover:border-white/[0.16]',
        className,
      )}
    >
      <div className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-violet-400 via-indigo-500 to-cyan-400 opacity-70" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 sm:w-[112px] sm:flex-col sm:gap-1 sm:px-2 sm:py-3">
          <span className="font-display text-base font-semibold text-white">
            {fmtTime(session.startTime)}
          </span>
          <span className="hidden text-[10px] uppercase tracking-wider text-zinc-500 sm:block">
            to {fmtTime(session.endTime)}
          </span>
          <span className="text-[10px] text-zinc-500 sm:hidden">— {fmtTime(session.endTime)}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={session.track?.includes('Keynote') ? 'violet' : 'cyan'}>
              {session.track || 'Session'}
            </Badge>
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
              <MapPin className="h-3 w-3" /> {session.hall}
            </span>
            {session.status === 'live' && <Badge tone="live" dot />}
          </div>

          <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-white">
            {session.title}
          </h3>
          {session.description && (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
              {session.description}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {session.speaker?.name && (
              <div className="flex items-center gap-2">
                <Avatar
                  src={session.speaker.avatar}
                  name={session.speaker.name}
                  size="xs"
                />
                <div>
                  <p className="text-[11px] font-medium text-zinc-200">{session.speaker.name}</p>
                  <p className="text-[10px] text-zinc-500">
                    {[session.speaker.role, session.speaker.company].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
            )}
            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Users className="h-3.5 w-3.5" />
              {session.registrationCount || 0}/{session.capacity} seats
            </span>
            <div className="hidden h-1 w-24 overflow-hidden rounded-full bg-white/[0.07] sm:block">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                style={{ width: `${Math.min(100, fill)}%` }}
              />
            </div>
          </div>
        </div>

        {showActions && (
          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">
            {onBookmark && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onBookmark(session)}
                className={cn(bookmarked && 'border-violet-400/40 text-violet-300')}
                aria-pressed={bookmarked}
              >
                {bookmarked ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
                {bookmarked ? 'Saved' : 'Save'}
              </Button>
            )}
            {onRegister &&
              (registered ? (
                onCancel ? (
                  <Button variant="ghost" size="sm" onClick={() => onCancel(session)} loading={busy}>
                    <X className="h-3.5 w-3.5" /> Cancel
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-300">
                    <CalendarCheck className="h-3.5 w-3.5" /> Going
                  </span>
                )
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onRegister(session)}
                  loading={busy}
                  disabled={seatsLeft === 0}
                >
                  {seatsLeft === 0 ? 'Full' : 'Reserve seat'}
                </Button>
              ))}
          </div>
        )}
      </div>
    </article>
  );
}
