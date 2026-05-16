import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

interface Props {
  icon?: string;
  title: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon = "inbox", title, message, action, className }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-12 px-6",
        className,
      )}
    >
      <div className="w-16 h-16 rounded-full bg-app-headerBg flex items-center justify-center text-ink-muted mb-4">
        <Icon name={icon} size={32} />
      </div>
      <h3 className="text-h3 text-ink mb-1">{title}</h3>
      {message && <p className="text-body text-ink-secondary max-w-md">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
