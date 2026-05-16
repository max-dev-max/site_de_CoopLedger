import { Icon } from "./Icon";
import { cn } from "@/lib/utils";
import { formatHash } from "@/lib/formatters";
import { toast } from "sonner";

interface Props {
  hash?: string | null;
  label?: string;
  variant?: "pill" | "banner";
  className?: string;
}

export function BlockchainIndicator({
  hash,
  label = "Vérifié blockchain",
  variant = "pill",
  className,
}: Props) {
  const copy = () => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    toast.success("Hash copié dans le presse-papier");
  };

  if (variant === "banner") {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-btn bg-success-bg px-4 py-3 text-success",
          className,
        )}
      >
        <Icon name="verified" size={20} className="text-success" />
        <div className="flex-1 min-w-0">
          <div className="text-body-sm font-semibold">{label}</div>
          {hash && (
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 text-hash text-ink-muted font-mono hover:text-ink"
            >
              {formatHash(hash, 6, 6)}
              <Icon name="content_copy" size={14} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-badge bg-success-bg text-success px-2 py-1 text-[11px] font-semibold",
        className,
      )}
    >
      <Icon name="verified" size={14} />
      Blockchain
    </span>
  );
}
