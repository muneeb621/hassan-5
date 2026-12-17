import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  Download,
  Eye,
  LayoutGrid,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { apiError } from '../../lib/api';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import ProgressBar from '../../components/ui/ProgressBar';
import { TrendChart, StatusDonut, BarMetrics } from '../../components/Charts';
import { compactNumber, downloadText, fmtDate, money, relativeTime } from '../../lib/utils';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/overview')
      .then((response) => setData(response.data.data))
      .catch((error) => toast.error(apiError(error)))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Expo', 'Status', 'Start date', 'Registrations', 'Booths', 'Allocated', 'Occupancy %', 'Revenue'],
      ...(data.expoPerformance || []).map((expo) => [
        `"${expo.title.replace(/"/g, '""')}"`,
        expo.status,
        fmtDate(expo.startDate, 'yyyy-MM-dd'),
        expo.registrations,
        expo.booths,
        expo.allocatedBooths,
        expo.occupancy,
        expo.revenue,
      ]),
    ];
    downloadText(
      `eventsphere-analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      rows.map((row) => row.join(',')).join('\n'),
    );
    toast.success('Analytics exported');
  };

  const totals = data?.totals;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="The whole show, measured live."
        description="Registration curves, booth demand and session popularity computed from real activity."
        actions={
          <Button variant="secondary" icon={Download} onClick={exportCsv} disabled={!data}>
            Export CSV
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="skeleton h-[124px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total registrations"
            value={compactNumber(totals?.registrations || 0)}
            icon={Ticket}
            hint={`${totals?.users || 0} platform accounts`}
            accent="violet"
          />
          <StatCard
            label="Booth occupancy"
            value={`${totals?.occupancyRate || 0}%`}
            icon={LayoutGrid}
            hint={`${totals?.availableBooths || 0} still available`}
            accent="cyan"
          />
          <StatCard
            label="Booth revenue"
            value={money(totals?.boothRevenue || 0)}
            icon={TrendingUp}
            hint={`${totals?.allocatedBooths || 0} allocated stands`}
            accent="emerald"
          />
          <StatCard
            label="Avg booth views"
            value={compactNumber(totals?.avgBoothViews || 0)}
            icon={Eye}
            hint={`${totals?.sessions || 0} sessions published`}
            accent="amber"
          />
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="glass rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Registration velocity</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Daily registrations and exhibitor applications · last 14 days
              </p>
            </div>
            <div className="flex items-center gap-4 text-[10px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-violet-400" /> Registrations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400" /> Applications
              </span>
            </div>
          </div>
          {loading ? (
            <div className="skeleton mt-4 h-[260px] rounded-xl" />
          ) : (
            <TrendChart data={data?.registrationsTrend || []} className="mt-4" />
          )}
        </div>

        <div className="grid gap-5">
          <div className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white">Booth status mix</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">Across all your expos</p>
            {loading ? (
              <div className="skeleton mt-4 h-[200px] rounded-xl" />
            ) : (
              <StatusDonut data={data?.boothStatus || []} height={210} />
            )}
          </div>
          <div className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white">Application outcomes</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">All time</p>
            {loading ? (
              <div className="skeleton mt-4 h-[200px] rounded-xl" />
            ) : (
              <StatusDonut data={data?.applicationsByStatus || []} height={210} />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Expo performance</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">Occupancy and registrations</p>
            </div>
            <BarChart3 className="h-4 w-4 text-violet-300" />
          </div>
          {loading ? (
            <div className="skeleton mt-4 h-[220px] rounded-xl" />
          ) : (
            <BarMetrics
              data={(data?.expoPerformance || []).slice(0, 6).map((expo) => ({
                name: expo.title.length > 12 ? `${expo.title.slice(0, 11)}…` : expo.title,
                value: expo.registrations,
              }))}
              className="mt-4"
              height={230}
            />
          )}
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Session popularity</h2>
              <p className="mt-0.5 text-[11px] text-zinc-500">Seats taken per session</p>
            </div>
            <CalendarDays className="h-4 w-4 text-cyan-300" />
          </div>
          {loading ? (
            <div className="skeleton mt-4 h-[220px] rounded-xl" />
          ) : (
            <div className="mt-4 space-y-3">
              {(data?.topSessions || []).slice(0, 6).map((session) => (
                <div key={session._id}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[12px] text-zinc-200">{session.title}</p>
                    <span className="shrink-0 text-[10px] text-zinc-500">
                      {session.registrationCount}/{session.capacity}
                    </span>
                  </div>
                  <ProgressBar
                    value={session.capacity ? (session.registrationCount / session.capacity) * 100 : 0}
                    tone="cyan"
                    className="mt-1.5"
                  />
                </div>
              ))}
              {(data?.topSessions || []).length === 0 && (
                <p className="py-8 text-center text-sm text-zinc-500">No sessions yet.</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="glass rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Expos at a glance</h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              {data?.expoPerformance?.length || 0} expos in your workspace
            </p>
          </div>
          <Button as={Link} to="/app/admin/expos" variant="ghost" size="xs">
            Manage expos <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                <th className="px-5 py-3 font-semibold">Expo</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Dates</th>
                <th className="px-5 py-3 text-right font-semibold">Registrations</th>
                <th className="px-5 py-3 text-right font-semibold">Occupancy</th>
                <th className="px-5 py-3 text-right font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {(data?.expoPerformance || []).map((expo) => (
                <tr key={expo._id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/app/admin/expos/${expo._id}`}
                      className="flex items-center gap-2.5 text-zinc-100 hover:text-violet-200"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/[0.05]">
                        {expo.coverImage ? (
                          <img src={expo.coverImage} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <Building2 className="h-3.5 w-3.5 text-zinc-500" />
                        )}
                      </span>
                      <span className="max-w-[220px] truncate text-[13px] font-medium">
                        {expo.title}
                      </span>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={expo.status} dot />
                  </td>
                  <td className="px-5 py-3.5 text-[11px] text-zinc-500">
                    {fmtDate(expo.startDate, 'MMM d')} – {fmtDate(expo.endDate, 'MMM d')}
                  </td>
                  <td className="px-5 py-3.5 text-right text-[13px] text-zinc-200">
                    {expo.registrations}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="ml-auto flex w-28 items-center gap-2">
                      <ProgressBar value={expo.occupancy} className="flex-1" />
                      <span className="w-8 text-right text-[10px] text-zinc-500">
                        {expo.occupancy}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right text-[13px] text-zinc-200">
                    {money(expo.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Most viewed exhibitors</h2>
            <Building2 className="h-4 w-4 text-violet-300" />
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.topExhibitors || []).map((exhibitor, index) => (
              <div key={exhibitor._id} className="flex items-center gap-3">
                <span className="w-4 text-center text-[10px] font-semibold text-zinc-600">
                  {index + 1}
                </span>
                <Avatar src={exhibitor.avatar} name={exhibitor.company || exhibitor.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-zinc-100">
                    {exhibitor.company || exhibitor.name}
                  </p>
                  <p className="truncate text-[10px] text-zinc-500">{exhibitor.category}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                  <Eye className="h-3 w-3" /> {exhibitor.views}
                </span>
              </div>
            ))}
            {(data?.topExhibitors || []).length === 0 && (
              <p className="py-8 text-center text-sm text-zinc-500">No exhibitor traffic yet.</p>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Fresh applications</h2>
            <Users className="h-4 w-4 text-cyan-300" />
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.recentApplications || []).map((application) => (
              <Link
                key={application._id}
                to={`/app/admin/expos/${application.expo?._id}?tab=applications`}
                className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5 transition hover:border-white/15"
              >
                <Avatar
                  src={application.exhibitor?.avatar}
                  name={application.companyName}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-zinc-100">
                    {application.companyName}
                  </p>
                  <p className="truncate text-[10px] text-zinc-500">{application.expo?.title}</p>
                </div>
                <div className="text-right">
                  <Badge tone={application.status} />
                  <p className="mt-1 text-[9px] text-zinc-600">
                    {relativeTime(application.createdAt)}
                  </p>
                </div>
              </Link>
            ))}
            {(data?.recentApplications || []).length === 0 && (
              <p className="py-8 text-center text-sm text-zinc-500">No applications yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
