import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T, index: number) => ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  loading?: boolean;
  loadingRows?: number;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  emptyMessage = "Aucune donnée",
  loading = false,
  loadingRows = 5,
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn("w-full overflow-x-auto thin-scroll", className)}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-app-headerBg border-b border-app-border">
            {columns.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width }}
                className={cn(
                  "h-11 px-4 text-label uppercase text-ink-muted font-semibold",
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center",
                  (!col.align || col.align === "left") && "text-left",
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: loadingRows }).map((_, idx) => (
                <tr key={`skel-${idx}`} className="border-b border-app-border">
                  {columns.map((col) => (
                    <td key={col.key} className="h-[52px] px-4">
                      <div className="h-3 rounded skeleton w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.length === 0
              ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="text-center text-ink-muted py-12 text-body"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              )
              : rows.map((row, index) => (
                  <tr
                    key={rowKey(row, index)}
                    className={cn(
                      "border-b border-app-border transition-colors duration-hover",
                      index % 2 === 0 ? "bg-white" : "bg-app-rowAlt",
                      onRowClick && "cursor-pointer hover:bg-app-hover",
                    )}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          "h-[52px] px-4 text-body-sm text-ink-secondary",
                          col.align === "right" && "text-right",
                          col.align === "center" && "text-center",
                          col.className,
                        )}
                      >
                        {col.render(row, index)}
                      </td>
                    ))}
                  </tr>
                ))}
        </tbody>
      </table>
    </div>
  );
}
