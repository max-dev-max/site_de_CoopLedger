import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  PageHeader,
  Pagination,
  ProgressBar,
  Select,
  type Column,
} from "@/components/ui";
import { formatFCFA, formatRelative } from "@/lib/formatters";

interface CoopRow {
  id: string;
  nom: string;
  region: string;
  filiere: string;
  membres: number;
  solde: number;
  txCount: number;
  statut: "LEGAL" | "EN_REGULARISATION" | "BLOQUEE";
  derniereActivite: string;
  scoreTransparence: number;
}

// Mock fallback : en attendant l'endpoint backend dédié, on affiche un message.
const MOCK: CoopRow[] = [];

export function CooperativesListAuditPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const size = 25;

  const rows = MOCK.filter(
    (r) => !search || r.nom.toLowerCase().includes(search.toLowerCase()) || r.id.includes(search),
  );

  return (
    <>
      <PageHeader
        title="Coopératives agricoles"
        subtitle="Toutes les coopératives enregistrées sur la plateforme"
        badge={<Badge tone="government">Lecture seule</Badge>}
      />

      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Input
            leftIcon="search"
            placeholder="Nom, ID, région…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="sm:col-span-2"
          />
          <Select>
            <option>Statut légal : tous</option>
            <option>Légale</option>
            <option>En régularisation</option>
            <option>Bloquée</option>
          </Select>
          <Select>
            <option>Filière : toutes</option>
            <option>Cacao</option>
            <option>Coton</option>
            <option>Maraîcher</option>
          </Select>
        </div>
      </Card>

      <Card noPadding>
        <DataTable<CoopRow>
          rows={rows.slice(page * size, (page + 1) * size)}
          rowKey={(r) => r.id}
          onRowClick={(r) => navigate(`/gouvernement/cooperatives/${r.id}`)}
          columns={columns(navigate)}
          emptyMessage="Aucune coopérative à afficher (endpoint d'agrégation à brancher côté backend)"
        />
        <div className="p-4">
          <Pagination
            page={page}
            totalPages={Math.ceil(rows.length / size)}
            totalElements={rows.length}
            pageSize={size}
            onPageChange={setPage}
          />
        </div>
      </Card>
    </>
  );
}

function columns(navigate: (path: string) => void): Column<CoopRow>[] {
  return [
    {
      key: "nom",
      header: "Coopérative",
      render: (r) => (
        <div>
          <div className="text-ink font-semibold">{r.nom}</div>
          <div className="text-xs text-ink-muted">{r.id}</div>
        </div>
      ),
    },
    { key: "region", header: "Région", render: (r) => <Badge tone="neutral">{r.region}</Badge> },
    { key: "filiere", header: "Filière", render: (r) => <Badge tone="primary">{r.filiere}</Badge> },
    {
      key: "membres",
      header: "Membres",
      align: "right",
      render: (r) => <span className="font-mono text-body-sm">{r.membres}</span>,
    },
    {
      key: "solde",
      header: "Solde",
      align: "right",
      render: (r) => <span className="font-mono text-success text-body-sm">{formatFCFA(r.solde)}</span>,
    },
    {
      key: "activite",
      header: "Activité",
      render: (r) => <span className="text-body-sm text-ink-muted">{formatRelative(r.derniereActivite)}</span>,
    },
    {
      key: "score",
      header: "Transparence",
      render: (r) => (
        <div className="min-w-[120px]">
          <ProgressBar value={r.scoreTransparence} tone={r.scoreTransparence >= 70 ? "success" : "warning"} />
          <div className="text-xs text-ink-muted mt-1">{r.scoreTransparence}%</div>
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <Button
          size="sm"
          variant="government"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/gouvernement/cooperatives/${r.id}`);
          }}
        >
          Audit complet
        </Button>
      ),
    },
  ];
}
