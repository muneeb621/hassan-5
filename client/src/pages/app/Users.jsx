import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Search,
  ShieldCheck,
  UserRound,
  Users as UsersIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EmptyState from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Field';
import { SkeletonRows } from '../../components/ui/Skeleton';
import { cn, fmtDate, roleLabel } from '../../lib/utils';

const roleFilters = [
  { value: '', label: 'Everyone' },
  { value: 'admin', label: 'Admins' },
  { value: 'organizer', label: 'Organizers' },
  { value: 'exhibitor', label: 'Exhibitors' },
  { value: 'attendee', label: 'Attendees' },
];

export default function Users() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 12, page };
    if (role) params.role = role;
    if (query) params.q = query;
    api
      .get('/users', { params })
      .then((response) => {
        if (!active) return;
        setRows(response.data.data.items);
        setPagination(response.data.data.pagination);
      })
      .catch((error) => {
        if (active) toast.error(apiError(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [role, query, page]);

  const update = async (row, payload, label) => {
    setBusy(row._id);
    try {
      const { data } = await api.patch(`/users/${row._id}/role`, payload);
      setRows((previous) =>
        previous.map((item) =>
          item._id === row._id
            ? { ...item, role: data.data.user.role, status: data.data.user.status }
            : item,
        ),
      );
      toast.success(label);
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setBusy('');
    }
  };

  const counts = roleFilters.slice(1).map((filter) => ({
    ...filter,
    count: rows.filter((row) => row.role === filter.value).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="The humans behind the expo."
        description="Search every account, adjust roles and keep the platform healthy."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {roleFilters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => {
                setRole(filter.value);
                setPage(1);
              }}
              className={cn(
                'shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition',
                role === filter.value
                  ? 'bg-white/[0.09] text-white'
                  : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200',
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or company…"
            className="input h-10 py-0 pl-10"
            aria-label="Search people"
          />
        </div>
      </div>

      {loading ? (
        <SkeletonRows rows={6} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No people match that search"
          description="Try a different role or clear the search term."
        />
      ) : (
        <div className="glass overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  <th className="px-5 py-3 font-semibold">Person</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {rows.map((row) => {
                  const self = String(row._id) === String(me?._id);
                  return (
                    <tr key={row._id} className="transition hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar src={row.avatar} name={row.name} size="sm" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate text-[13px] font-medium text-zinc-100">
                              {row.name}
                              {self && (
                                <span className="rounded bg-violet-500/20 px-1 py-0.5 text-[9px] font-semibold text-violet-200">
                                  you
                                </span>
                              )}
                            </p>
                            <p className="flex items-center gap-1 truncate text-[10px] text-zinc-500">
                              <Mail className="h-2.5 w-2.5" /> {row.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {self ? (
                          <Badge tone={row.role} />
                        ) : (
                          <Select
                            value={row.role}
                            disabled={busy === row._id}
                            onChange={(event) =>
                              update(
                                row,
                                { role: event.target.value },
                                `${row.name} is now ${roleLabel(event.target.value)}`,
                              )
                            }
                            className="h-8 w-[130px] rounded-lg py-0 text-[11px]"
                            aria-label={`Change role for ${row.name}`}
                          >
                            <option value="attendee">Attendee</option>
                            <option value="exhibitor">Exhibitor</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin">Admin</option>
                          </Select>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={row.status === 'active' ? 'approved' : 'rejected'} dot>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-[11px] text-zinc-500">
                        {fmtDate(row.createdAt, 'MMM d, yyyy')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {self ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-zinc-600">
                            <ShieldCheck className="h-3 w-3" /> protected
                          </span>
                        ) : (
                          <Button
                            size="xs"
                            variant={row.status === 'active' ? 'outline' : 'success'}
                            loading={busy === row._id}
                            onClick={() =>
                              update(
                                row,
                                { status: row.status === 'active' ? 'suspended' : 'active' },
                                row.status === 'active'
                                  ? `${row.name} suspended`
                                  : `${row.name} reactivated`,
                              )
                            }
                          >
                            {row.status === 'active' ? 'Suspend' : 'Reactivate'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3">
            <p className="text-[11px] text-zinc-500">
              {pagination?.total || rows.length} people
              {role ? ` · ${roleLabel(role)}s` : ''}
            </p>
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <span className="text-[11px] text-zinc-500">
                  {pagination.page} / {pagination.pages}
                </span>
                <Button
                  variant="outline"
                  size="xs"
                  disabled={!pagination.hasNext}
                  onClick={() => setPage((value) => value + 1)}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-4">
        {counts.map((item) => (
          <div key={item.value} className="glass flex items-center gap-3 rounded-xl px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.05] text-violet-300">
              <UserRound className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{item.count}</p>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
