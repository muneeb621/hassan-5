import { useMemo, useState } from 'react';
import { LayoutGrid, Plus, Store } from 'lucide-react';
import { cn } from '../lib/utils';

const statusStyles = {
  available: 'border-emerald-400/35 bg-emerald-400/[0.09] text-emerald-300 hover:bg-emerald-400/[0.16]',
  pending: 'border-amber-400/35 bg-amber-400/[0.09] text-amber-300 hover:bg-amber-400/[0.16]',
  allocated: 'border-violet-400/30 bg-violet-500/[0.12] text-violet-200 hover:bg-violet-500/[0.2]',
  blocked: 'border-white/10 bg-white/[0.02] text-zinc-600 cursor-not-allowed',
};

const legend = [
  { status: 'available', label: 'Available', dot: 'bg-emerald-400' },
  { status: 'pending', label: 'On hold', dot: 'bg-amber-400' },
  { status: 'allocated', label: 'Exhibitor', dot: 'bg-violet-400' },
  { status: 'blocked', label: 'Blocked', dot: 'bg-zinc-600' },
];

export default function FloorPlan({
  booths = [],
  selectedId,
  onSelect,
  adminMode = false,
  onAdd,
  className,
  title = 'Interactive floor plan',
}) {
  const [hall, setHall] = useState('All');

  const halls = useMemo(
    () => ['All', ...Array.from(new Set(booths.map((booth) => booth.hall).filter(Boolean)))],
    [booths],
  );

  const filtered = hall === 'All' ? booths : booths.filter((booth) => booth.hall === hall);
  const rows = Math.max(
    8,
    ...filtered.map((booth) => (booth.position?.y || 0) + (booth.position?.h || 2)),
    0,
  );
  const height = rows * 54 + 56;

  const counts = filtered.reduce(
    (acc, booth) => ({ ...acc, [booth.status]: (acc[booth.status] || 0) + 1 }),
    {},
  );

  return (
    <div className={cn('glass overflow-hidden rounded-2xl', className)}>
      <div className="flex flex-col gap-3 border-b border-white/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <LayoutGrid className="h-4 w-4 text-violet-300" /> {title}
          </h3>
          <p className="mt-1 text-[11px] text-zinc-500">
            {counts.available || 0} available · {counts.allocated || 0} exhibiting ·{' '}
            {counts.pending || 0} on hold
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {halls.length > 2 && (
            <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
              {halls.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setHall(item)}
                  className={cn(
                    'shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition',
                    hall === item
                      ? 'bg-white/10 text-white'
                      : 'text-zinc-500 hover:text-zinc-200',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          {adminMode && onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 text-[11px] font-medium text-violet-200 transition hover:bg-violet-500/20"
            >
              <Plus className="h-3.5 w-3.5" /> Add booth
            </button>
          )}
        </div>
      </div>

      <div className="relative overflow-x-auto bg-ink-900/30 p-4 sm:p-5">
        <div className="grid-pattern absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative min-w-[660px]" style={{ height }}>
          <div className="absolute inset-x-[18%] top-0 flex h-7 items-center justify-center rounded-b-xl border border-t-0 border-violet-400/25 bg-gradient-to-r from-violet-500/20 via-fuchsia-500/10 to-cyan-400/15">
            <span className="text-[9px] font-semibold uppercase tracking-[0.32em] text-violet-200/90">
              Main stage
            </span>
          </div>

          {filtered.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500">
              <Store className="h-7 w-7" />
              <p className="text-sm">No booths in this hall yet.</p>
            </div>
          )}

          {filtered.map((booth) => {
            const position = booth.position || { x: 0, y: 0, w: 2, h: 2 };
            const selected = String(selectedId) === String(booth._id);
            return (
              <button
                key={booth._id}
                type="button"
                disabled={booth.status === 'blocked' && !adminMode}
                onClick={() => onSelect?.(booth)}
                aria-pressed={selected}
                title={`${booth.code} · ${booth.hall} · ${booth.status}${
                  booth.exhibitor?.company?.name || booth.exhibitor?.name
                    ? ` · ${booth.exhibitor.company?.name || booth.exhibitor.name}`
                    : ''
                }`}
                style={{
                  left: `${(position.x / 12) * 100}%`,
                  width: `${(position.w / 12) * 100 - 0.6}%`,
                  top: 44 + (position.y / rows) * (height - 64),
                  height: `${(position.h / rows) * (height - 64) - 6}px`,
                }}
                className={cn(
                  'absolute overflow-hidden rounded-lg border p-1.5 text-left transition duration-200',
                  statusStyles[booth.status] || statusStyles.available,
                  onSelect && booth.status !== 'blocked' && 'cursor-pointer hover:z-10 hover:-translate-y-0.5 hover:shadow-lg',
                  selected && 'z-20 scale-[1.03] border-white/60 shadow-glow ring-2 ring-white/60',
                )}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold leading-none">{booth.code}</span>
                  <span className="text-[7px] font-semibold uppercase leading-none opacity-60">
                    {booth.size?.slice(0, 3)}
                  </span>
                </span>
                <span className="mt-1 block truncate text-[8px] leading-tight opacity-75">
                  {booth.exhibitor?.company?.name ||
                    booth.exhibitor?.name ||
                    (booth.status === 'available' ? 'Open' : booth.status)}
                </span>
              </button>
            );
          })}

          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            <span className="rounded-t-lg border border-b-0 border-white/10 bg-white/[0.03] px-5 py-1 text-[8px] font-semibold uppercase tracking-[0.28em] text-zinc-600">
              Entrance
            </span>
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          {legend.map((item) => (
            <span key={item.status} className="inline-flex items-center gap-1.5 text-[10px] text-zinc-500">
              <span className={cn('h-1.5 w-1.5 rounded-full', item.dot)} />
              {item.label}
            </span>
          ))}
          <span className="ml-auto text-[10px] text-zinc-600">
            {filtered.length} booths · {halls.length > 1 ? `${halls.length - 1} halls` : 'single hall'}
          </span>
        </div>
      </div>
    </div>
  );
}
