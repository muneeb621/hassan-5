import { cn } from '../../lib/utils';

export default function Tabs({ tabs, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn(
        'no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.025] p-1',
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-medium transition',
              active
                ? 'bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.1)]'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
            )}
          >
            {Icon && <Icon className="h-4 w-4" strokeWidth={1.8} />}
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  active ? 'bg-violet-500/25 text-violet-200' : 'bg-white/[0.06] text-zinc-400',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
