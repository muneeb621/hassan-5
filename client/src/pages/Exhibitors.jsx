import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import api from '../lib/api';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import { cn } from '../lib/utils';

const categories = [
  'All',
  'Robotics',
  'Artificial Intelligence',
  'Mobility',
  'Fintech',
  'Climate Tech',
  'Design',
  'Health Tech',
  'Cloud',
  'Creative',
  'Logistics',
];

export default function Exhibitors() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 320);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 12, page };
    if (query) params.q = query;
    if (category) params.category = category;

    api
      .get('/users/exhibitors', { params })
      .then((response) => {
        if (!active) return;
        setData(response.data.data.items);
        setPagination(response.data.data.pagination);
      })
      .catch(() => {
        if (active) setData([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, category, page]);

  return (
    <div className="relative pb-20 pt-28 sm:pt-32">
      <div className="glow-orb right-0 top-20 h-72 w-72 bg-cyan-500/15" />

      <section className="section-shell relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Building2 className="h-3.5 w-3.5 text-cyan-300" /> Exhibitor directory
          </span>
          <h1 className="mt-5 text-balance text-4xl font-semibold sm:text-5xl">
            Meet the people <span className="accent-text">building things.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400">
            Search the companies exhibiting across EventSphere. Find a partner, a product, or a
            conversation worth having.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(search.trim());
              setPage(1);
            }}
            className="glass mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-2xl p-1.5"
          >
            <Search className="ml-3 h-4 w-4 shrink-0 text-zinc-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Company, product or keyword…"
              aria-label="Search exhibitors"
              className="h-10 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setQuery('');
                }}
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

        <div className="no-scrollbar mt-10 flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setCategory(item === 'All' ? '' : item);
                setPage(1);
              }}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                (item === 'All' && !category) || category === item
                  ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200',
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-7 flex items-center justify-between text-xs text-zinc-500">
          <span>
            {pagination?.total ?? 0} exhibiting companies
            {category ? ` · ${category}` : ''}
          </span>
          {(query || category) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setQuery('');
                setCategory('');
              }}
              className="text-violet-300 hover:text-violet-200"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading &&
            [0, 1, 2, 3, 4, 5].map((item) => <SkeletonCard key={item} />)}

          {!loading &&
            data.map((exhibitor) => (
              <article
                key={exhibitor._id}
                className="glass card-hover relative flex flex-col overflow-hidden rounded-2xl p-5"
              >
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan-400/[0.07] to-transparent" />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      src={exhibitor.company?.logo || exhibitor.avatar}
                      name={exhibitor.company?.name || exhibitor.name}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-white">
                        {exhibitor.company?.name || exhibitor.name}
                      </h2>
                      <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                        {exhibitor.company?.category || 'Exhibitor'} · {exhibitor.name}
                      </p>
                    </div>
                  </div>
                  {exhibitor.boothCount > 0 && (
                    <span className="shrink-0 rounded-full border border-violet-400/20 bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                      {exhibitor.boothCount} booth{exhibitor.boothCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <p className="relative mt-4 line-clamp-2 min-h-[38px] text-[13px] leading-relaxed text-zinc-400">
                  {exhibitor.company?.description || exhibitor.bio || 'Building something worth a closer look.'}
                </p>

                <div className="relative mt-3 flex flex-wrap gap-1.5">
                  {(exhibitor.company?.products || []).slice(0, 3).map((product) => (
                    <span
                      key={product}
                      className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400"
                    >
                      {product}
                    </span>
                  ))}
                </div>

                <div className="relative mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                  <Link
                    to={`/exhibitors/${exhibitor._id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
                  >
                    <Store className="h-3.5 w-3.5" /> View profile
                  </Link>
                  <span className="inline-flex items-center gap-1 text-[10px] text-zinc-600">
                    <MapPin className="h-3 w-3" /> {exhibitor.company?.category || 'Exhibitor'}
                  </span>
                </div>
              </article>
            ))}
        </div>

        {!loading && data.length === 0 && (
          <EmptyState
            icon={Sparkles}
            title="No exhibitors found"
            description="Try a broader search. Exhibitors appear here as soon as their application is approved."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setQuery('');
                  setCategory('');
                }}
              >
                Reset directory
              </Button>
            }
          />
        )}

        {pagination && pagination.pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-zinc-500">
              Page {pagination.page} of {pagination.pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
