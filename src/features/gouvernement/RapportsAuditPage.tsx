import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  Icon,
  PageHeader,
  Select,
  type Column,
} from "@/components/ui";
import { formatDateTime, formatHash } from "@/lib/formatters";

interface RapportRow {
  id: string;
  date: string;
  operateur: string;
  type: "FINANCIER" | "GOUVERNANCE" | "ALERTES" | "COMPLET";
  cooperatives: number;
  hash: string;
}

const MOCK: RapportRow[] = [];

export function RapportsAuditPage() {
  return (
    <>
      <PageHeader
        title="Rapports d'audit"
        subtitle="Génération et historique des rapports officiels"
        badge={<Badge tone="government">Lecture seule</Badge>}
      />

      <Card className="mb-6">
        <CardHeader title="Générer un rapport d'audit" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <Select label="Coopérative(s)">
            <option>Toutes</option>
          </Select>
          <Select label="Région">
            <option>Toutes</option>
            <option>Maritime</option>
            <option>Plateaux</option>
          </Select>
          <Select label="Période">
            <option>Ce mois</option>
            <option>Trimestre</option>
            <option>Année</option>
          </Select>
          <Select label="Type de rapport">
            <option value="FINANCIER">Financier</option>
            <option value="GOUVERNANCE">Gouvernance</option>
            <option value="ALERTES">Alertes</option>
            <option value="COMPLET">Complet</option>
          </Select>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="government"
            leftIcon={<Icon name="play_arrow" size={16} />}
            onClick={() => toast.info("Génération du rapport...")}
          >
            Générer
          </Button>
          <Button variant="secondary" leftIcon={<Icon name="download" size={16} />}>
            Télécharger PDF certifié
          </Button>
        </div>
        <p className="text-xs text-ink-muted mt-3">
          Ce rapport est certifié par la blockchain CoopLedger et porte un hash de vérification.
        </p>
      </Card>

      <Card noPadding>
        <div className="p-6">
          <CardHeader title="Historique des rapports générés" />
        </div>
        <DataTable<RapportRow>
          rows={MOCK}
          rowKey={(r) => r.id}
          columns={columns}
          emptyMessage="Aucun rapport généré pour l'instant"
        />
      </Card>
    </>
  );
}

const columns: Column<RapportRow>[] = [
  { key: "date", header: "Date", render: (r) => formatDateTime(r.date) },
  { key: "operateur", header: "Opérateur", render: (r) => r.operateur },
  { key: "type", header: "Type", render: (r) => <Badge tone="government">{r.type}</Badge> },
  { key: "coops", header: "Coopératives", align: "right", render: (r) => r.cooperatives },
  { key: "hash", header: "Hash", render: (r) => <span className="font-mono text-hash">{formatHash(r.hash)}</span> },
  {
    key: "actions",
    header: "",
    align: "right",
    render: () => (
      <Button size="sm" variant="ghost" leftIcon={<Icon name="download" size={14} />}>
        Télécharger
      </Button>
    ),
  },
];
