import { format, formatDistanceToNow, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

/**
 * Formate un montant en FCFA avec espace comme séparateur de milliers.
 * Ex : 4250000 -> "4 250 000 FCFA"
 */
export function formatFCFA(value: number | string | null | undefined, withSuffix = true): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(num)) return "—";
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(num);
  return withSuffix ? `${formatted} FCFA` : formatted;
}

/**
 * Formate un montant compact pour les axes de graphiques.
 * Ex : 4250000 -> "4,3M"
 */
export function formatFCFACompact(value: number): string {
  if (Math.abs(value) >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1).replace(".", ",")}Md`;
  }
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${Math.round(value / 1_000)}K`;
  }
  return String(value);
}

/**
 * Tronque un hash blockchain au format "0x7a...2c8d".
 */
export function formatHash(hash: string | null | undefined, headChars = 4, tailChars = 4): string {
  if (!hash) return "—";
  if (hash.length <= headChars + tailChars + 2) return hash;
  return `${hash.slice(0, headChars + 2)}…${hash.slice(-tailChars)}`;
}

export function formatDate(value: string | Date | null | undefined, pattern = "dd MMM yyyy"): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, pattern, { locale: fr });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, "dd MMM yyyy 'à' HH:mm", { locale: fr });
}

export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return formatDistanceToNow(date, { addSuffix: true, locale: fr });
}

export function initials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
