import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Avatar,
  Badge,
  BlockchainIndicator,
  Button,
  Card,
  CardHeader,
  DataTable,
  EmptyState,
  Icon,
  PageHeader,
  ProgressBar,
  Skeleton,
  StatCard,
  TransactionStatusBadge,
  TransactionTypeBadge,
  type Column,
} from "@/components/ui";
import { Breadcrumb } from "@/components/layout";
import { LineChart } from "@/components/charts/LineChart";
import { dashboardApi, transactionApi } from "@/lib/api";
import { formatDateTime, formatFCFA, formatHash } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types";

type Tab = "vue" | "transactions" | "votes" | "prets" | "membres" | "rapports";

export function CooperativeAuditDetailPage() {
  const { coopId } = useParams<{ coopId: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("vue");

  const stats = useQuery({ queryKey: ["dashboard", "stats", coopId], queryFn: dashboardApi.stats, retry: false });
  const solde = useQuery({ queryKey: ["dashboard", "solde", 12, coopId], queryFn: () => dashboardApi.solde(12), retry: false });
  const txs = useQuery({ queryKey: ["transactions", coopId], queryFn: () => transactionApi.list({ size: 10 }), retry: false });

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Vue nationale", to: "/gouvernement/dashboard" },
          { label: "Coopératives", to: "/gouvernement/cooperatives" },
          { label: coopId ?? "—" },
        ]}
      />

      {/* Bandeau coop */}
      <Card className="mb-6 flex flex-wrap items-center gap-4">
        <Avatar name="Coopérative" size={48} />
        <div className="flex-1 min-w-0">
          <h2 className="text-h2 text-ink">Coopérative {coopId}</h2>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-body-sm text-ink-secondary">
            <Badge tone="primary">Cacao</Badge>
            <span>Région Maritime</span>
            <span>•</span>
            <span>Créée en 2019</span>
            <Badge tone="success">Légale</Badge>
          </div>
        </div>
        <div className="text-right">
          <div className="text-label uppercase text-ink-muted">Score de transparence</div>
          <div className="text-h2 font-mono text-primary">82%</div>
          <ProgressBar value={82} tone="success" className="w-32 mt-1" />
        </div>
        <BlockchainIndicator />
      </Card>

      {/* Tabs */}
      <div className="bg-white border border-app-border rounded-card mb-6 overflow-x-auto thin-scroll">
        <div className="flex border-b border-app-border min-w-max">
          {(
            [
              { key: "vue", label: "Vue d'ensemble", icon: "dashboard" },
              { key: "transactions", label: "Transactions", icon: "account_balance_wallet" },
              { key: "votes", label: "Votes", icon: "how_to_vote" },
              { key: "prets", label: "Prêts", icon: "credit_card" },
              { key: "membres", label: "Membres", icon: "groups" },
              { key: "rapports", label: "Rapports", icon: "description" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "px-5 py-3 inline-flex items-center gap-2 text-body-sm font-medium transition-colors whitespace-nowrap",
                tab === t.key
                  ? "border-b-2 border-government text-government"
                  : "text-ink-secondary hover:text-ink",
              )}
            >
              <Icon name={t.icon} size={16} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <PageHeader title={tabTitle(tab)} actions={<ExportButtons />} />

      {tab === "vue" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              icon="account_balance"
              iconTone="government"
              label="Solde total"
              value={formatFCFA(stats.data?.soldeTotal ?? 0, false)}
            />
            <StatCard
              icon="groups"
              iconTone="government"
              label="Membres actifs"
              value={stats.data?.membresActifs ?? 0}
              monoValue={false}
            />
            <StatCard
              icon="receipt_long"
              iconTone="warning"
              label="Tx ce mois"
              value={stats.data?.transactionsMois ?? 0}
              monoValue={false}
            />
            <StatCard
              icon="how_to_vote"
              iconTone="purple"
              label="Votes en cours"
              value={stats.data?.votesActifs ?? 0}
              monoValue={false}
            />
          </div>

          <Card className="mb-6">
            <CardHeader title="Évolution du solde — 12 mois" />
            {solde.isLoading ? (
              <Skeleton height="320px" />
            ) : (
              <LineChart
                data={solde.data ?? []}
                series={[{ dataKey: "solde", label: "Solde", color: "#1565C0" }]}
              />
            )}
          </Card>

          <Card noPadding>
            <div className="p-6">
              <CardHeader title="Dernières transactions" />
            </div>
            <DataTable<Transaction>
              loading={txs.isLoading}
              rows={txs.data?.content ?? []}
              rowKey={(t) => t.txId}
              onRowClick={(t) => navigate(`/transactions/${t.txId}`)}
              columns={txColumns}
              emptyMessage="Aucune transaction disponible"
            />
          </Card>
        </>
      )}

      {tab !== "vue" && (
        <Card>
          <EmptyState
            icon="info"
            title={`Onglet ${tabTitle(tab)}`}
            message="Cet onglet réutilise la page coopérative correspondante en mode lecture seule (boutons d'action masqués)."
          />
        </Card>
      )}
    </>
  );
}

function tabTitle(tab: Tab): string {
  return {
    vue: "Vue d'ensemble",
    transactions: "Transactions",
    votes: "Votes",
    prets: "Prêts",
    membres: "Membres",
    rapports: "Rapports",
  }[tab];
}

function ExportButtons() {
  return (
    <>
      <Button variant="government" leftIcon={<Icon name="download" size={16} />}>
        Exporter PDF audit
      </Button>
      <Button variant="secondary" leftIcon={<Icon name="file_present" size={16} />}>
        Exporter CSV
      </Button>
    </>
  );
}

const txColumns: Column<Transaction>[] = [
  { key: "date", header: "Date", render: (t) => formatDateTime(t.date) },
  { key: "type", header: "Type", render: (t) => <TransactionTypeBadge type={t.type} /> },
  {
    key: "description",
    header: "Description",
    render: (t) => <span className="line-clamp-1 text-body-sm text-ink">{t.description}</span>,
  },
  {
    key: "montant",
    header: "Montant",
    align: "right",
    render: (t) => <span className="font-mono">{formatFCFA(t.montant)}</span>,
  },
  { key: "statut", header: "Statut", render: (t) => <TransactionStatusBadge status={t.statut} /> },
  { key: "hash", header: "Hash", render: (t) => <span className="font-mono text-hash text-ink-muted">{formatHash(t.hashTx)}</span> },
];
