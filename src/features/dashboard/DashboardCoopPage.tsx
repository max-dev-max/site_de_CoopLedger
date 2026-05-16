import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { dashboardApi, transactionApi, voteApi } from "@/lib/api";
import {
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
} from "@/components/ui";
import { LineChart } from "@/components/charts/LineChart";
import { DonutChart } from "@/components/charts/DonutChart";
import { formatDateTime, formatFCFA, formatHash, formatRelative } from "@/lib/formatters";
import type { Column } from "@/components/ui";
import type { Transaction } from "@/types";

export function DashboardCoopPage() {
  const navigate = useNavigate();

  const statsQuery = useQuery({ queryKey: ["dashboard", "stats"], queryFn: dashboardApi.stats });
  const soldeQuery = useQuery({ queryKey: ["dashboard", "solde"], queryFn: () => dashboardApi.solde(6) });
  const repartitionQuery = useQuery({ queryKey: ["dashboard", "repartition"], queryFn: dashboardApi.repartition });
  const recentTx = useQuery({ queryKey: ["transactions", { limit: 5 }], queryFn: () => transactionApi.list({ size: 5 }) });
  const votes = useQuery({ queryKey: ["votes", "ACTIVE"], queryFn: () => voteApi.list({ statut: "ACTIVE", size: 5 }) });
  const alertes = useQuery({ queryKey: ["alertes"], queryFn: dashboardApi.alertes });

  const stats = statsQuery.data;

  const donutData = repartitionQuery.data
    ? [
        { name: "Contributions", value: repartitionQuery.data.contributions, color: "#43A047" },
        { name: "Ventes", value: repartitionQuery.data.ventes, color: "#1565C0" },
        { name: "Dépenses", value: repartitionQuery.data.depenses, color: "#FF8F00" },
        { name: "Réserve", value: repartitionQuery.data.reserve, color: "#AB47BC" },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        badge={<BlockchainIndicator />}
        actions={
          <Button
            variant="secondary"
            leftIcon={<Icon name="refresh" size={16} />}
            onClick={() => {
              statsQuery.refetch();
              soldeQuery.refetch();
              repartitionQuery.refetch();
              recentTx.refetch();
            }}
          >
            Actualiser
          </Button>
        }
      />

      {/* Bandeau blockchain */}
      <BlockchainIndicator
        variant="banner"
        label="Toutes les données sont vérifiées sur Hyperledger Fabric"
        className="mb-6"
      />

      {/* KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statsQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton height="120px" />
            </Card>
          ))
        ) : (
          <>
            <StatCard
              icon="apartment"
              iconTone="primary"
              label="Solde du grand livre"
              value={formatFCFA(stats?.soldeTotal ?? 0, false)}
              trend={
                stats?.evolutionSolde != null
                  ? {
                      value: `${stats.evolutionSolde > 0 ? "+" : ""}${stats.evolutionSolde}%`,
                      direction: stats.evolutionSolde > 0 ? "up" : stats.evolutionSolde < 0 ? "down" : "flat",
                      suffix: " vs mois dernier",
                    }
                  : undefined
              }
            />
            <StatCard
              icon="groups"
              iconTone="info"
              label="Membres actifs"
              value={stats?.membresActifs ?? 0}
              monoValue={false}
              trend={
                stats?.evolutionMembres
                  ? {
                      value: `+${stats.evolutionMembres}`,
                      direction: "up",
                      suffix: " ce mois",
                    }
                  : undefined
              }
            />
            <StatCard
              icon="bolt"
              iconTone="warning"
              label="Transactions ce mois"
              value={stats?.transactionsMois ?? 0}
              monoValue={false}
              hint={
                stats?.totalTransactionsMois != null
                  ? `Total : ${formatFCFA(stats.totalTransactionsMois)}`
                  : undefined
              }
            />
            <StatCard
              icon="how_to_vote"
              iconTone="purple"
              label="Votes actifs"
              value={stats?.votesActifs ?? 0}
              monoValue={false}
            />
          </>
        )}
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card className="lg:col-span-8">
          <CardHeader title="Analyse de performance" subtitle="Évolution du solde — 6 derniers mois" />
          {soldeQuery.isLoading ? (
            <Skeleton height="320px" />
          ) : (soldeQuery.data?.length ?? 0) === 0 ? (
            <EmptyState icon="show_chart" title="Aucune donnée" />
          ) : (
            <LineChart
              data={soldeQuery.data ?? []}
              series={[{ dataKey: "solde", label: "Solde", color: "#43A047" }]}
            />
          )}
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader title="Répartition des fonds" />
          {repartitionQuery.isLoading ? (
            <Skeleton height="280px" />
          ) : donutData.length === 0 ? (
            <EmptyState icon="pie_chart" title="Aucune donnée" />
          ) : (
            <DonutChart data={donutData} />
          )}
        </Card>
      </div>

      {/* Transactions récentes */}
      <Card className="mb-6" noPadding>
        <div className="p-6">
          <CardHeader
            title="Transactions récentes"
            actions={
              <Link to="/transactions" className="text-body-sm text-primary font-semibold hover:underline">
                Voir tout
              </Link>
            }
          />
        </div>
        <DataTable<Transaction>
          loading={recentTx.isLoading}
          rows={recentTx.data?.content ?? []}
          rowKey={(r) => r.txId}
          onRowClick={(r) => navigate(`/transactions/${r.txId}`)}
          emptyMessage="Aucune transaction enregistrée"
          columns={txColumns}
        />
      </Card>

      {/* Votes actifs + Alertes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Votes actifs"
            actions={
              <Link to="/votes" className="text-body-sm text-primary font-semibold hover:underline">
                Voir tous
              </Link>
            }
          />
          {votes.isLoading ? (
            <Skeleton height="120px" />
          ) : (votes.data?.content.length ?? 0) === 0 ? (
            <EmptyState icon="how_to_vote" title="Aucun vote actif" />
          ) : (
            <ul className="space-y-4">
              {votes.data!.content.slice(0, 4).map((v) => (
                <li key={v.voteId} className="border-b border-app-border last:border-0 pb-3 last:pb-0">
                  <Link to={`/votes/${v.voteId}`} className="block hover:bg-app-hover -mx-2 px-2 py-1 rounded">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-body font-medium text-ink line-clamp-1">{v.titre}</span>
                      <span className="text-body-sm text-ink-muted shrink-0">
                        {formatRelative(v.dateCloture)}
                      </span>
                    </div>
                    <ProgressBar value={50} tone="primary" className="mt-2" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Alertes récentes"
            actions={
              <Link to="/alertes" className="text-body-sm text-primary font-semibold hover:underline">
                Voir toutes
              </Link>
            }
          />
          {alertes.isLoading ? (
            <Skeleton height="120px" />
          ) : (alertes.data?.length ?? 0) === 0 ? (
            <EmptyState icon="check_circle" title="Aucune alerte" />
          ) : (
            <ul className="space-y-3">
              {alertes.data!.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-start gap-3 pb-2 border-b border-app-border last:border-0">
                  <span
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      a.niveau === "CRITIQUE" ? "bg-error" : a.niveau === "AVERTISSEMENT" ? "bg-warning" : "bg-info"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-ink line-clamp-2">{a.message}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{formatRelative(a.horodatage)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

const txColumns: Column<Transaction>[] = [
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
      <div className="min-w-0">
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
      <span className={`font-mono text-amount-md ${t.type === "VENTE" || t.type === "COTISATION" ? "text-success" : "text-error"}`}>
        {t.type === "VENTE" || t.type === "COTISATION" ? "+" : "-"}
        {formatFCFA(t.montant)}
      </span>
    ),
  },
  { key: "statut", header: "Statut", render: (t) => <TransactionStatusBadge status={t.statut} /> },
  {
    key: "hash",
    header: "Hash",
    render: (t) => (
      <span className="font-mono text-hash text-ink-muted">{formatHash(t.hashTx)}</span>
    ),
  },
];
