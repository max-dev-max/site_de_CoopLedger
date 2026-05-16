import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatFCFA, formatFCFACompact } from "@/lib/formatters";

interface Props {
  data: { mois: string; [key: string]: string | number }[];
  series: { dataKey: string; label: string; color: string }[];
  height?: number;
}

export function GroupedBarChart({ data, series, height = 280 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 4 }} barCategoryGap="30%">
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
          }}
        />
        <Legend iconType="square" wrapperStyle={{ paddingTop: 8, fontSize: 13 }} />
        {series.map((s) => (
          <Bar
            key={s.dataKey}
            dataKey={s.dataKey}
            name={s.label}
            fill={s.color}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
