import { useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}

const sizeClass: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

export function Modal({ open, onClose, title, children, footer, size = "md" }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "w-full bg-white rounded-card shadow-xl flex flex-col max-h-[90vh]",
          sizeClass[size],
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-app-border">
            <h2 className="text-h2 text-ink">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-muted hover:text-ink p-1 rounded"
              aria-label="Fermer"
            >
              <Icon name="close" size={20} />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-5 thin-scroll">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-app-border">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
