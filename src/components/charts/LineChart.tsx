import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { formatFCFA, formatFCFACompact } from "@/lib/formatters";

interface LineChartProps {
  data: { mois: string; [key: string]: string | number }[];
  series: { dataKey: string; label: string; color: string }[];
  height?: number;
}

export function LineChart({ data, series, height = 320 }: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.dataKey} id={`grad-${s.dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="4 4" stroke="#E0E0E0" vertical={false} />
        <XAxis
          dataKey="mois"
          tick={{ fontSize: 12, fill: "#616161" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#616161" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => formatFCFACompact(v)}
          width={56}
        />
        <Tooltip
          formatter={(value: number) => formatFCFA(value)}
          contentStyle={{
            backgroundColor: "#fff",
            border: "1px solid #E0E0E0",
            borderRadius: 8,
            fontSize: 13,
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          }}
          labelStyle={{ fontWeight: 600, color: "#1A1A1A" }}
        />
        <Legend
          iconType="circle"
          wrapperStyle={{ paddingTop: 8, fontSize: 13 }}
        />
        {series.map((s) => (
          <Area
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.label}
            stroke={s.color}
            strokeWidth={2}
            fill={`url(#grad-${s.dataKey})`}
            activeDot={{ r: 5, strokeWidth: 2, fill: "#fff", stroke: s.color }}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
