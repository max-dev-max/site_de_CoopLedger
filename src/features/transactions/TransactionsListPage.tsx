import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Button,
  Card,
  DataTable,
  Icon,
  Input,
  PageHeader,
  Pagination,
  Select,
  TransactionStatusBadge,
  TransactionTypeBadge,
  type Column,
} from "@/components/ui";
import { transactionApi, type TransactionFilters } from "@/lib/api";
import { formatDateTime, formatFCFA, formatHash } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Transaction, TransactionStatus, TransactionType } from "@/types";

const TYPE_CHIPS: Array<{ label: string; value: TransactionType | "" }> = [
  { label: "Tout", value: "" },
  { label: "Vente", value: "VENTE" },
  { label: "Achat", value: "ACHAT" },
  { label: "Utilité", value: "UTILITE" },
  { label: "Cotisation", value: "COTISATION" },
];

export function TransactionsListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<TransactionFilters>({ page: 0, size: 25 });
  const [search, setSearch] = useState("");

  const update = (partial: Partial<TransactionFilters>) =>
    setFilters((f) => ({ ...f, ...partial, page: partial.page ?? 0 }));

  const query = useQuery({
    queryKey: ["transactions", filters],
    queryFn: () => transactionApi.list(filters),
  });
  const stats = useQuery({ queryKey: ["transactions", "stats"], queryFn: transactionApi.stats });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    update({ search, page: 0 });
  };

  return (
    <>
      <PageHeader
        title="Historique des transactions"
        subtitle={`Période de rapport : ${new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}`}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Icon name="download" size={16} />}>
              Exporter PDF
            </Button>
            <Button variant="secondary" leftIcon={<Icon name="file_present" size={16} />}>
              Exporter CSV
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Icon name="warning" size={16} />}
              onClick={() => toast.info("Formulaire d'anomalie à implémenter")}
              className="text-warning border-warning hover:bg-warning-bg"
            >
              Signaler une anomalie
            </Button>
          </>
        }
      />

      {/* Résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="flex items-center gap-4">
          <span className="w-10 h-10 rounded-full bg-success-bg text-success flex items-center justify-center">
            <Icon name="trending_up" size={20} />
          </span>
          <div>
            <div className="text-body-sm text-ink-muted">Recettes</div>
            <div className="font-mono text-h2 text-success">{formatFCFA(stats.data?.totalRecettes ?? 0)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="w-10 h-10 rounded-full bg-error-bg text-error flex items-center justify-center">
            <Icon name="trending_down" size={20} />
          </span>
          <div>
            <div className="text-body-sm text-ink-muted">Dépenses</div>
            <div className="font-mono text-h2 text-error">{formatFCFA(stats.data?.totalDepenses ?? 0)}</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4 bg-primary text-white border-primary">
          <span className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
            <Icon name="account_balance" size={20} className="text-white" />
          </span>
          <div>
            <div className="text-body-sm text-white/80">Solde net</div>
            <div className="font-mono text-h2">{formatFCFA(stats.data?.soldeNet ?? 0)}</div>
          </div>
        </Card>
      </div>

      {/* Filtres */}
      <Card className="mb-6">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-end">
          <Input
            placeholder="Rechercher hash, description ou acheteur…"
            leftIcon="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="flex-1 min-w-[240px]"
          />
          <Select
            label="Statut"
            value={filters.statut ?? ""}
            onChange={(e) => update({ statut: e.target.value as TransactionStatus | "" })}
            containerClassName="w-44"
          >
            <option value="">Tous les statuts</option>
            <option value="VALIDEE">Validée</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="REJETEE">Rejetée</option>
          </Select>
          <Button type="submit">Filtrer</Button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2 overflow-x-auto">
          {TYPE_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => update({ type: chip.value, page: 0 })}
              className={cn(
                "px-3 py-1.5 rounded-full text-body-sm transition-colors whitespace-nowrap",
                (filters.type ?? "") === chip.value
                  ? "bg-primary text-white"
                  : "bg-app-headerBg text-ink-secondary hover:bg-app-hover",
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Tableau */}
      <Card noPadding>
        <DataTable<Transaction>
          loading={query.isLoading}
          rows={query.data?.content ?? []}
          rowKey={(t) => t.txId}
          onRowClick={(t) => navigate(`/transactions/${t.txId}`)}
          columns={columns}
          emptyMessage="Aucune transaction trouvée pour ces filtres"
        />
        <div className="p-4">
          <Pagination
            page={filters.page ?? 0}
            totalPages={query.data?.totalPages ?? 0}
            totalElements={query.data?.totalElements}
            pageSize={filters.size ?? 25}
            onPageChange={(page) => update({ page })}
            onPageSizeChange={(size) => update({ size, page: 0 })}
          />
        </div>
      </Card>
    </>
  );
}

const columns: Column<Transaction>[] = [
  {
    key: "date",
    header: "Date",
    render: (t) => <span className="text-body-sm">{formatDateTime(t.date)}</span>,
  },
  { key: "type", header: "Type", render: (t) => <TransactionTypeBadge type={t.type} /> },
  {
    key: "description",
    header: "Description",
    render: (t) => (
      <div>
        <div className="text-body-sm text-ink font-medium line-clamp-1">{t.description}</div>
        {t.categorie && <div className="text-xs text-ink-muted">{t.categorie}</div>}
      </div>
    ),
  },
  {
    key: "montant",
    header: "Montant",
    align: "right",
    render: (t) => (
      <span
        className={`font-mono text-amount-md ${
          t.type === "VENTE" || t.type === "COTISATION" ? "text-success" : "text-error"
        }`}
      >
        {t.type === "VENTE" || t.type === "COTISATION" ? "+" : "-"}
        {formatFCFA(t.montant)}
      </span>
    ),
  },
  { key: "statut", header: "Statut", render: (t) => <TransactionStatusBadge status={t.statut} /> },
  {
    key: "hash",
    header: "Hash TX",
    render: (t) => (
      <span className="font-mono text-hash text-ink-muted">{formatHash(t.hashTx)}</span>
    ),
  },
];
