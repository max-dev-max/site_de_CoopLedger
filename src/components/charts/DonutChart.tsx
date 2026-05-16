import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

interface Props {
  data: DonutSlice[];
  height?: number;
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({ data, height = 280, centerLabel = "Total", centerValue = "100%" }: Props) {
  const total = data.reduce((acc, d) => acc + d.value, 0);

  return (
    <div className="flex flex-col lg:flex-row items-center gap-6">
      <div className="relative" style={{ width: height, height }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={1}
              startAngle={90}
              endAngle={-270}
              isAnimationActive
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="#fff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string) => [
                `${((value / total) * 100).toFixed(1)} %`,
                name,
              ]}
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #E0E0E0",
                borderRadius: 8,
                fontSize: 13,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-body-sm text-ink-muted">{centerLabel}</div>
          <div className="text-h2 text-ink font-bold">{centerValue}</div>
        </div>
      </div>
      <ul className="flex-1 flex flex-col gap-3 text-body-sm">
        {data.map((slice) => {
          const pct = total ? (slice.value / total) * 100 : 0;
          return (
            <li key={slice.name} className="flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: slice.color }}
              />
              <span className="flex-1 text-ink">{slice.name}</span>
              <span className="font-semibold text-ink">{pct.toFixed(0)} %</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
