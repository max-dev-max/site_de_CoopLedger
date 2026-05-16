import { cn } from "@/lib/utils";

interface Props {
  value: number; // 0-100
  tone?: "primary" | "success" | "error" | "warning" | "neutral" | "government";
  height?: number;
  showLabel?: boolean;
  className?: string;
  threshold?: number;
}

const toneColor: Record<NonNullable<Props["tone"]>, { bg: string; fill: string }> = {
  primary: { bg: "bg-success-bg", fill: "bg-primary-accent" },
  success: { bg: "bg-success-bg", fill: "bg-success" },
  error: { bg: "bg-error-bg", fill: "bg-error" },
  warning: { bg: "bg-warning-bg", fill: "bg-warning" },
  neutral: { bg: "bg-[#F5F5F5]", fill: "bg-ink-muted" },
  government: { bg: "bg-info-bg", fill: "bg-government" },
};

export function ProgressBar({
  value,
  tone = "primary",
  height = 8,
  showLabel = false,
  className,
  threshold,
}: Props) {
  const pct = Math.max(0, Math.min(100, value));
  const c = toneColor[tone];

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn("relative w-full rounded-full overflow-hidden", c.bg)}
        style={{ height }}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", c.fill)}
          style={{ width: `${pct}%` }}
        />
        {threshold != null && (
          <div
            className="absolute top-0 bottom-0 border-r border-dashed border-ink-muted"
            style={{ left: `${Math.max(0, Math.min(100, threshold))}%` }}
            aria-label={`Seuil ${threshold}%`}
          />
        )}
      </div>
      {showLabel && (
        <div className="mt-1 text-body-sm font-semibold text-ink">{pct.toFixed(0)}%</div>
      )}
    </div>
  );
}
