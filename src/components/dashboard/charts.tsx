"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/format";

type ChartRow = Record<string, string | number>;

type SeriesChartProps = {
  data: ChartRow[];
  xKey: string;
  yKey: string;
  color?: string;
};

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--color-muted-foreground)", fontSize: 12 },
};

// only the three things we read, so this stays stable across recharts versions
type ChartTooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: unknown;
  format: (value: number) => string;
};

function ChartTooltip({ active, payload, label, format }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-card px-3 py-2 text-sm shadow-md">
      <p className="text-xs text-muted-foreground">{String(label)}</p>
      <p className="font-semibold text-ink">{format(Number(payload[0].value))}</p>
    </div>
  );
}

const formatSales = (value: number) => `${value} ${value === 1 ? "sale" : "sales"}`;

export function CountBarChart({ data, xKey, yKey, color = "var(--color-chart-1)" }: SeriesChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip
          cursor={{ fill: "var(--color-muted)", opacity: 0.6 }}
          content={({ active, payload, label }) => (
            <ChartTooltip active={active} payload={payload} label={label} format={formatSales} />
          )}
        />
        <Bar dataKey={yKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MoneyAreaChart({ data, xKey, yKey, color = "var(--color-chart-2)" }: SeriesChartProps) {
  const gradientId = `fill-${yKey}`;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey={xKey} {...axisProps} />
        <YAxis {...axisProps} tickFormatter={(v) => `$${v}`} />
        <Tooltip
          cursor={{ stroke: "var(--color-muted-foreground)", strokeDasharray: "4 4" }}
          content={({ active, payload, label }) => (
            <ChartTooltip active={active} payload={payload} label={label} format={formatPrice} />
          )}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--color-card)" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}