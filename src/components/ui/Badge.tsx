import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "purple"
  | "neutral"
  | "primary"
  | "government";

const toneStyles: Record<BadgeTone, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-[#FFF8E1] text-warning-text",
  error: "bg-error-bg text-error",
  info: "bg-info-bg text-info",
  purple: "bg-purple-bg text-purple-text",
  neutral: "bg-[#F5F5F5] text-ink-secondary",
  primary: "bg-success-bg text-primary",
  government: "bg-info-bg text-government",
};

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-badge px-2.5 py-1 text-badge uppercase tracking-wide whitespace-nowrap",
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
