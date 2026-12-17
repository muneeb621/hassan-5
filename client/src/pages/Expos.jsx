import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import api from '../lib/api';
import ExpoCard from '../components/ExpoCard';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import { THEMES } from '../lib/constants';
import { cn } from '../lib/utils';

const statusFilters = [
  { value: '', label: 'All expos' },
  { value: 'live', label: 'Live now' },
  { value: 'completed', label: 'Past events' },
];

export default function Expos() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const theme = searchParams.get('theme') || '';
  const status = searchParams.get('status') || '';

  const [search, setSearch] = useState(query);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (search.trim()) next.set('q', search.trim());
      else next.delete('q');
      setSearchParams(next, { replace: true });
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [query, theme, status]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 9, page };
    if (query) params.q = query;
    if (theme) params.theme = theme;
    if (status) params.status = status;

    api
      .get('/expos', { params })
      .then((response) => {
        if (active) setData(response.data.data);
      })
      .catch(() => {
        if (active) setData({ items: [], pagination: null });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, theme, status, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(query || theme || status);

  return (
    <div className="relative pb-20 pt-28 sm:pt-32">
      <div className="glow-orb left-1/2 top-10 h-72 w-[520px] -translate-x-1/2 bg-violet-600/20" />

      <section className="section-shell relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Discovery
          </span>
          <h1 className="mt-5 text-balance text-4xl font-semibold sm:text-5xl">
            Find your next <span className="accent-text">room.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
            Technology, design, climate, culture. Search live and upcoming expos, then step onto the
            floor plan.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateParam('q', search.trim());
            }}
            className="glass mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-2xl p-1.5"
          >
            <Search className="ml-3 h-4 w-4 shrink-0 text-zinc-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by expo, city or theme…"
              aria-label="Search expos"
              className="h-10 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <Button type="submit" size="sm" className="shrink-0">
              Search
            </Button>
          </form>
        </div>

        <div className="mt-10 flex flex-col gap-4">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {THEMES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => updateParam('theme', theme === item ? '' : item)}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                  theme === item
                    ? 'border-violet-400/40 bg-violet-500/15 text-violet-200'
                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200',
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
            <div className="flex items-center gap-1.5">
              {statusFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => updateParam('status', filter.value)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                    status === filter.value
                      ? 'bg-white/[0.09] text-white'
                      : 'text-zinc-500 hover:text-zinc-200',
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {data.pagination?.total ?? 0} expo{data.pagination?.total === 1 ? '' : 's'}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-violet-300 transition hover:text-violet-200"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-7">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <SkeletonCard key={item} />
                ))}
              </motion.div>
            ) : data.items.length > 0 ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {data.items.map((expo) => (
                  <ExpoCard key={expo._id} expo={expo} />
                ))}
              </motion.div>
            ) : (
              <EmptyState
                key="empty"
                icon={CalendarDays}
                title="No expos match that search"
                description="Try a different theme or clear your filters. New experiences are added every week."
                action={
                  hasFilters ? (
                    <Button onClick={clearFilters} variant="secondary" size="sm">
                      Clear filters
                    </Button>
                  ) : (
                    <Button as={Link} to="/register" size="sm">
                      Create an account
                    </Button>
                  )
                }
              />
            )}
          </AnimatePresence>
        </div>

        {data.pagination && data.pagination.pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="text-xs text-zinc-500">
              Page {data.pagination.page} of {data.pagination.pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!data.pagination.hasNext}
              onClick={() => setPage((value) => value + 1)}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
