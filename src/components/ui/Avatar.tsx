import { initials } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  size?: number;
  className?: string;
  tone?: "green" | "blue" | "neutral";
}

const toneStyles = {
  green: "bg-primary text-white",
  blue: "bg-government text-white",
  neutral: "bg-app-headerBg text-ink-secondary",
};

export function Avatar({ name, size = 36, className, tone = "green" }: Props) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold uppercase",
        toneStyles[tone],
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.38)),
      }}
      aria-label={name}
    >
      {initials(name)}
    </div>
  );
}
