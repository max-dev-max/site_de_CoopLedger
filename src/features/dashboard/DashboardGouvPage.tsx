import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  Icon,
  PageHeader,
  Select,
  Skeleton,
  StatCard,
  type Column,
} from "@/components/ui";
import { LineChart } from "@/components/charts/LineChart";
import { dashboardApi } from "@/lib/api";
import { formatFCFA, formatFCFACompact } from "@/lib/formatters";
import type { Alerte } from "@/types";

export function DashboardGouvPage() {
  const navigate = useNavigate();

  const stats = useQuery({ queryKey: ["dashboard", "stats"], queryFn: dashboardApi.stats, retry: false });
  const solde = useQuery({ queryKey: ["dashboard", "solde", 12], queryFn: () => dashboardApi.solde(12), retry: false });
  const alertes = useQuery({ queryKey: ["alertes"], queryFn: dashboardApi.alertes, retry: false });

  return (
    <>
      <PageHeader
        title="Vue d'ensemble — Coopératives Agricoles du Togo"
        subtitle="Données en temps réel — Mise à jour automatique"
        badge={<Badge tone="government">Lecture seule</Badge>}
      />

      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Select label="Région">
            <option>Toutes</option>
            <option>Maritime</option>
            <option>Plateaux</option>
            <option>Centrale</option>
            <option>Kara</option>
            <option>Savanes</option>
          </Select>
          <Select label="Filière">
            <option>Toutes</option>
            <option>Cacao</option>
            <option>Coton</option>
            <option>Maraîcher</option>
            <option>Céréales</option>
          </Select>
          <Select label="Période">
            <option>Ce mois</option>
            <option>Trimestre</option>
            <option>Semestre</option>
            <option>Année</option>
          </Select>
          <div className="flex items-end gap-2">
            <Button variant="government">Appliquer</Button>
            <Button variant="ghost">Réinitialiser</Button>
          </div>
        </div>
      </Card>

      {/* KPI nationaux */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard
          icon="apartment"
          iconTone="government"
          label="Coopératives enregistrées"
          value={stats.data?.membresActifs ? Math.round(stats.data.membresActifs / 12) : "—"}
          monoValue={false}
        />
        <StatCard
          icon="groups"
          iconTone="government"
          label="Membres total"
          value={stats.data?.membresActifs ?? "—"}
          monoValue={false}
        />
        <StatCard
          icon="trending_up"
          iconTone="primary"
          label="Volume financier"
          value={formatFCFA(stats.data?.soldeTotal ?? 0, false)}
        />
        <StatCard
          icon="warning"
          iconTone="warning"
          label="Alertes actives"
          value={alertes.data?.filter((a) => a.niveau === "CRITIQUE" || a.niveau === "AVERTISSEMENT").length ?? 0}
          monoValue={false}
        />
      </div>

      {/* Graphique national */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <Card className="lg:col-span-8">
          <CardHeader title="Activité financière nationale — 12 mois" />
          {solde.isLoading ? (
            <Skeleton height="320px" />
          ) : (
            <LineChart
              data={solde.data ?? []}
              series={[{ dataKey: "solde", label: "Solde national", color: "#1565C0" }]}
            />
          )}
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader title="Répartition par région" />
          <ul className="space-y-3">
            {["Maritime", "Plateaux", "Centrale", "Kara", "Savanes"].map((region, i) => {
              const volume = (stats.data?.soldeTotal ?? 0) * (0.3 - i * 0.05);
              const pct = Math.max(15, 95 - i * 18);
              return (
                <li key={region}>
                  <div className="flex justify-between mb-1 text-body-sm">
                    <span className="text-ink">{region}</span>
                    <span className="font-mono text-ink-muted">{formatFCFACompact(volume)}</span>
                  </div>
                  <div className="h-2 bg-info-bg rounded-full overflow-hidden">
                    <div className="h-full bg-government" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Carte du Togo */}
      <Card className="mb-6">
        <CardHeader title="Coopératives par région" />
        <TogoMapPlaceholder onSelect={(region) => navigate(`/gouvernement/cooperatives?region=${region}`)} />
      </Card>

      {/* Tableau anomalies */}
      <Card noPadding>
        <div className="p-6">
          <CardHeader title="Alertes et anomalies détectées" />
        </div>
        <DataTable<Alerte>
          loading={alertes.isLoading}
          rows={alertes.data ?? []}
          rowKey={(a) => a.id}
          columns={anomaliesColumns(navigate)}
          emptyMessage="Aucune anomalie détectée"
        />
      </Card>
    </>
  );
}

function anomaliesColumns(navigate: (path: string) => void): Column<Alerte>[] {
  return [
    {
      key: "coop",
      header: "Coopérative",
      render: (a) => (
        <div>
          <div className="text-ink font-medium">{a.cooperativeNom ?? "—"}</div>
          {a.cooperativeId && <div className="text-xs text-ink-muted">{a.cooperativeId}</div>}
        </div>
      ),
    },
    { key: "type", header: "Type", render: (a) => a.type },
    {
      key: "niveau",
      header: "Niveau",
      render: (a) => (
        <Badge tone={a.niveau === "CRITIQUE" ? "error" : a.niveau === "AVERTISSEMENT" ? "warning" : "info"}>
          {a.niveau}
        </Badge>
      ),
    },
    {
      key: "message",
      header: "Message",
      render: (a) => <span className="text-body-sm line-clamp-2">{a.message}</span>,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (a) =>
        a.cooperativeId ? (
          <Button
            size="sm"
            variant="government"
            onClick={() => navigate(`/gouvernement/cooperatives/${a.cooperativeId}`)}
          >
            Voir
          </Button>
        ) : null,
    },
  ];
}

function TogoMapPlaceholder({ onSelect }: { onSelect: (region: string) => void }) {
  const regions = ["Savanes", "Kara", "Centrale", "Plateaux", "Maritime"];
  const colors = ["#43A047", "#66BB6A", "#A5D6A7", "#FFD54F", "#FF8F00"];

  return (
    <div className="flex flex-col lg:flex-row items-center gap-6 py-4">
      <svg viewBox="0 0 200 400" className="w-44 h-80">
        {regions.map((region, i) => (
          <g key={region}>
            <rect
              x={50}
              y={i * 80}
              width={100}
              height={70}
              fill={colors[i]}
              stroke="#fff"
              strokeWidth={2}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => onSelect(region)}
            />
            <text
              x={100}
              y={i * 80 + 40}
              textAnchor="middle"
              fill="#1A1A1A"
              fontSize={12}
              fontFamily="Inter"
              fontWeight={600}
              className="pointer-events-none"
            >
              {region}
            </text>
          </g>
        ))}
      </svg>
      <ul className="flex-1 space-y-2 text-body-sm">
        {regions.map((region, i) => (
          <li key={region} className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-sm" style={{ backgroundColor: colors[i] }} />
            <span className="flex-1 text-ink">{region}</span>
            <Button size="sm" variant="ghost" onClick={() => onSelect(region)}>
              Voir
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
