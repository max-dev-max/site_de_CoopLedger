import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardHeader,
  Icon,
  PageHeader,
  Select,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { LineChart } from "@/components/charts/LineChart";
import { GroupedBarChart } from "@/components/charts/GroupedBarChart";
import { dashboardApi, extractErrorMessage } from "@/lib/api";
import { formatFCFA } from "@/lib/formatters";

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export function RapportsPage() {
  const now = new Date();
  const [annee, setAnnee] = useState(now.getFullYear());
  const [mois, setMois] = useState(now.getMonth() + 1);

  const rapportQuery = useQuery({
    queryKey: ["rapport", annee, mois],
    queryFn: () => dashboardApi.rapport(annee, mois),
    retry: false,
  });
  const soldeQuery = useQuery({ queryKey: ["dashboard", "solde", 6], queryFn: () => dashboardApi.solde(6) });

  const generer = useMutation({
    mutationFn: () => dashboardApi.genererRapport(annee, mois),
    onSuccess: () => {
      toast.success("Rapport généré avec succès");
      rapportQuery.refetch();
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const stats = rapportQuery.data;
  const barData =
    soldeQuery.data?.map((d) => ({
      mois: d.mois,
      Recettes: d.recettes ?? 0,
      Dépenses: d.depenses ?? 0,
    })) ?? [];

  return (
    <>
      <PageHeader
        title="Rapports de transparence"
        subtitle={`Période : ${MONTHS[mois - 1]} ${annee}`}
      />

      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-3">
          <Select label="Mois" value={mois} onChange={(e) => setMois(Number(e.target.value))} containerClassName="w-48">
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </Select>
          <Select label="Année" value={annee} onChange={(e) => setAnnee(Number(e.target.value))} containerClassName="w-36">
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </Select>
          <Button
            leftIcon={<Icon name="auto_awesome" size={16} />}
            loading={generer.isPending}
            onClick={() => generer.mutate()}
          >
            Générer le rapport
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {rapportQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton height="100px" />
            </Card>
          ))
        ) : (
          <>
            <StatCard
              icon="trending_up"
              iconTone="primary"
              label="Recettes"
              value={formatFCFA(stats?.totalRecettes ?? 0, false)}
            />
            <StatCard
              icon="trending_down"
              iconTone="error"
              label="Dépenses"
              value={formatFCFA(stats?.totalDepenses ?? 0, false)}
            />
            <StatCard
              icon="account_balance"
              iconTone="info"
              label="Solde net"
              value={formatFCFA(stats?.soldeNet ?? 0, false)}
            />
            <StatCard
              icon="receipt_long"
              iconTone="warning"
              label="Transactions"
              value={stats?.nbTransactions ?? 0}
              monoValue={false}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader title="Croissance du solde (6 mois)" />
          {soldeQuery.isLoading ? (
            <Skeleton height="240px" />
          ) : (
            <LineChart
              data={soldeQuery.data ?? []}
              series={[{ dataKey: "solde", label: "Solde", color: "#43A047" }]}
              height={240}
            />
          )}
        </Card>
        <Card>
          <CardHeader title="Revenus mensuels vs Dépenses" />
          {soldeQuery.isLoading ? (
            <Skeleton height="240px" />
          ) : (
            <GroupedBarChart
              data={barData}
              series={[
                { dataKey: "Recettes", label: "Recettes", color: "#43A047" },
                { dataKey: "Dépenses", label: "Dépenses", color: "#FF8F00" },
              ]}
              height={240}
            />
          )}
        </Card>
      </div>

      <Card className="bg-app-headerBg border-app-border">
        <h3 className="text-h3 mb-1">Exporter le rapport</h3>
        <p className="text-body-sm text-ink-secondary mb-4">
          Générez un rapport officiel pour vos partenaires et bailleurs. Ce rapport est certifié par
          la blockchain CoopLedger.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            leftIcon={<Icon name="download" size={16} />}
            onClick={() => window.open(dashboardApi.rapportPdfUrl(annee, mois), "_blank")}
          >
            Télécharger PDF
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Icon name="file_present" size={16} />}
            onClick={() => window.open(dashboardApi.rapportXlsxUrl(annee, mois), "_blank")}
          >
            Exporter Excel
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Icon name="share" size={16} />}
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success("Lien copié");
            }}
          >
            Partager le lien
          </Button>
        </div>
      </Card>
    </>
  );
}
