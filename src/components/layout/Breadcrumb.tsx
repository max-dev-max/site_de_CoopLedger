import { Link } from "react-router-dom";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  items: Crumb[];
  className?: string;
}

export function Breadcrumb({ items, className }: Props) {
  return (
    <nav aria-label="Fil d'Ariane" className={cn("flex items-center gap-1 text-body-sm mb-2", className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1">
            {idx > 0 && <Icon name="chevron_right" size={14} className="text-ink-muted" />}
            {item.to && !isLast ? (
              <Link to={item.to} className="text-ink-secondary hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "text-ink font-medium" : "text-ink-secondary"}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
