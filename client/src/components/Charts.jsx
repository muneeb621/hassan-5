import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn } from '../lib/utils';

const DONUT_COLORS = ['#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#64748b'];

const tooltipStyle = {
  background: 'rgba(9,12,23,.96)',
  border: '1px solid rgba(255,255,255,.1)',
  borderRadius: 12,
  fontSize: 12,
  color: '#e4e4e7',
  boxShadow: '0 24px 60px -24px rgba(0,0,0,.9)',
  padding: '8px 12px',
};

const axisProps = {
  stroke: 'rgba(255,255,255,.14)',
  tick: { fill: '#71717a', fontSize: 11 },
  tickLine: false,
  axisLine: false,
};

export function TrendChart({ data = [], className, height = 260, keys = ['registrations', 'applications'] }) {
  const series = {
    registrations: { color: '#8b5cf6', label: 'Registrations' },
    applications: { color: '#22d3ee', label: 'Applications' },
  };

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
          <defs>
            {keys.map((key) => (
              <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={series[key].color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={series[key].color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
          <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={24} />
          <YAxis {...axisProps} allowDecimals={false} width={38} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(255,255,255,.15)' }} />
          {keys.map((key) => (
            <Area
              key={key}
              type="monotone"
              dataKey={key}
              name={series[key].label}
              stroke={series[key].color}
              strokeWidth={2}
              fill={`url(#grad-${key})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({ data = [], className, height = 240, legend = true }) {
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

  if (!total) {
    return (
      <div
        className={cn('flex flex-col items-center justify-center text-sm text-zinc-500', className)}
        style={{ height }}
      >
        <span className="h-16 w-16 rounded-full border-2 border-dashed border-white/10" />
        <p className="mt-3 text-xs">No data yet</p>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={3}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          {legend && (
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              formatter={(value) => <span style={{ color: '#a1a1aa', fontSize: 11 }}>{value}</span>}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarMetrics({ data = [], className, height = 260, dataKey = 'value', labelKey = 'name', color = '#8b5cf6' }) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
          <XAxis dataKey={labelKey} {...axisProps} interval={0} tick={{ fill: '#71717a', fontSize: 10 }} />
          <YAxis {...axisProps} allowDecimals={false} width={38} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
          <Bar dataKey={dataKey} radius={[6, 6, 0, 0]} fill={color} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export { DONUT_COLORS };
