import { Button } from "./Button";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

interface Props {
  page: number; // 0-indexed
  totalPages: number;
  totalElements?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: number[];
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizes = [10, 25, 50],
  className,
}: Props) {
  if (totalPages <= 0) return null;

  const from = totalElements && pageSize ? page * pageSize + 1 : null;
  const to = totalElements && pageSize ? Math.min((page + 1) * pageSize, totalElements) : null;

  // Compute page numbers around current page
  const windowSize = 5;
  let start = Math.max(0, page - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize);
  start = Math.max(0, end - windowSize);
  const pages: number[] = [];
  for (let p = start; p < end; p++) pages.push(p);

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 mt-4", className)}>
      <div className="text-body-sm text-ink-secondary">
        {totalElements != null && pageSize
          ? `Affichage de ${from}-${to} sur ${totalElements}`
          : `Page ${page + 1} / ${totalPages}`}
      </div>
      <div className="flex items-center gap-2">
        {onPageSizeChange && pageSize && (
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 text-body-sm rounded-btn border border-app-border bg-white px-2"
            aria-label="Lignes par page"
          >
            {pageSizes.map((s) => (
              <option key={s} value={s}>
                {s} / page
              </option>
            ))}
          </select>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          aria-label="Page précédente"
        >
          <Icon name="chevron_left" size={18} />
        </Button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={cn(
              "h-8 min-w-[32px] px-2 rounded-btn text-body-sm font-semibold",
              p === page
                ? "bg-primary text-white"
                : "text-ink-secondary hover:bg-app-hover",
            )}
          >
            {p + 1}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label="Page suivante"
        >
          <Icon name="chevron_right" size={18} />
        </Button>
      </div>
    </div>
  );
}
