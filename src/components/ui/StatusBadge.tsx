import { Badge } from "./Badge";
import type { LoanStatus, MembreStatus, TransactionStatus, TransactionType, VoteStatus } from "@/types";

const TX_STATUS: Record<TransactionStatus, { label: string; tone: "success" | "warning" | "error" | "info" }> = {
  VALIDEE: { label: "Validée", tone: "success" },
  EN_ATTENTE: { label: "En attente", tone: "warning" },
  REJETEE: { label: "Rejetée", tone: "error" },
  EN_COURS: { label: "En cours", tone: "info" },
};

const TX_TYPE: Record<TransactionType, { label: string; tone: "success" | "warning" | "neutral" | "info" | "purple" }> = {
  VENTE: { label: "Vente", tone: "success" },
  ACHAT: { label: "Achat", tone: "warning" },
  UTILITE: { label: "Utilité", tone: "neutral" },
  COTISATION: { label: "Cotisation", tone: "info" },
  PRET: { label: "Prêt", tone: "purple" },
  REMBOURSEMENT: { label: "Remboursement", tone: "info" },
};

const VOTE_STATUS: Record<VoteStatus, { label: string; tone: "success" | "neutral" | "error" }> = {
  ACTIVE: { label: "Actif", tone: "success" },
  CLOTUREE: { label: "Clôturé", tone: "neutral" },
  APPROUVE: { label: "Approuvé", tone: "success" },
  REJETE: { label: "Rejeté", tone: "error" },
};

const LOAN_STATUS: Record<LoanStatus, { label: string; tone: "info" | "purple" | "error" | "warning" }> = {
  EN_COURS: { label: "En cours", tone: "info" },
  SOLDE: { label: "Soldé", tone: "purple" },
  EN_DEFAUT: { label: "En défaut", tone: "error" },
  EN_ATTENTE: { label: "En attente", tone: "warning" },
};

const MEMBRE_STATUS: Record<MembreStatus, { label: string; tone: "success" | "warning" | "error" }> = {
  ACTIF: { label: "Actif", tone: "success" },
  SUSPENDU: { label: "Suspendu", tone: "warning" },
  EXCLU: { label: "Exclu", tone: "error" },
};

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const cfg = TX_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  const cfg = TX_TYPE[type];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function VoteStatusBadge({ status }: { status: VoteStatus }) {
  const cfg = VOTE_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const cfg = LOAN_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function MembreStatusBadge({ status }: { status: MembreStatus }) {
  const cfg = MEMBRE_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
