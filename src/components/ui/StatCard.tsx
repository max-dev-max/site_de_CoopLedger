import type { ReactNode } from "react";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

type Tone = "primary" | "info" | "warning" | "purple" | "error" | "government";

const toneStyles: Record<Tone, string> = {
  primary: "bg-success-bg text-primary",
  info: "bg-info-bg text-info",
  warning: "bg-warning-bg text-warning",
  purple: "bg-purple-bg text-purple-text",
  error: "bg-error-bg text-error",
  government: "bg-info-bg text-government",
};

interface StatCardProps {
  icon: string;
  iconTone?: Tone;
  label: ReactNode;
  value: ReactNode;
  trend?: { value: string; direction: "up" | "down" | "flat"; suffix?: string };
  hint?: ReactNode;
  className?: string;
  monoValue?: boolean;
  variant?: "default" | "filled";
}

export function StatCard({
  icon,
  iconTone = "primary",
  label,
  value,
  trend,
  hint,
  className,
  monoValue = true,
  variant = "default",
}: StatCardProps) {
  const isFilled = variant === "filled";

  return (
    <Card
      className={cn(
        "flex flex-col gap-3",
        isFilled && "bg-primary text-white border-primary",
        className,
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center",
          isFilled ? "bg-white/15 text-white" : toneStyles[iconTone],
        )}
      >
        <Icon name={icon} size={24} />
      </div>
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "text-amount-xl",
            monoValue && "font-mono",
            !isFilled && "text-primary",
            isFilled && "text-white",
          )}
        >
          {value}
        </div>
        <div className={cn("text-body-sm mt-1", isFilled ? "text-white/80" : "text-ink-secondary")}>
          {label}
        </div>
      </div>
      {trend && (
        <div
          className={cn(
            "inline-flex items-center self-start gap-1 rounded-badge px-2 py-1 text-[11px] font-semibold",
            trend.direction === "up" && "bg-success-bg text-success",
            trend.direction === "down" && "bg-error-bg text-error",
            trend.direction === "flat" && "bg-[#F5F5F5] text-ink-secondary",
          )}
        >
          <Icon
            name={
              trend.direction === "up"
                ? "trending_up"
                : trend.direction === "down"
                  ? "trending_down"
                  : "trending_flat"
            }
            size={14}
          />
          {trend.value}
          {trend.suffix && <span className="text-ink-muted font-normal">{trend.suffix}</span>}
        </div>
      )}
      {hint && !trend && <div className="text-body-sm text-ink-muted">{hint}</div>}
    </Card>
  );
}
