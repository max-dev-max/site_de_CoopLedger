import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  Icon,
  Input,
  MembreStatusBadge,
  PageHeader,
  Pagination,
  Select,
  type Column,
} from "@/components/ui";
import { membreApi } from "@/lib/api";
import { formatFCFA } from "@/lib/formatters";
import { ROLE_LABELS } from "@/lib/roles";
import type { Membre, MembreStatus } from "@/types";
import type { UserRole } from "@/lib/roles";

export function MembresListPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [statut, setStatut] = useState<MembreStatus | "">("");
  const [filiere, setFiliere] = useState("");
  const size = 25;

  const query = useQuery({
    queryKey: ["membres", { page, search, role, statut, filiere }],
    queryFn: () => membreApi.list({ page, size, search, role, statut, filiere }),
  });

  return (
    <>
      <PageHeader
        title="Membres de la coopérative"
        subtitle={`${query.data?.totalElements ?? 0} membres au total`}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Icon name="download" size={16} />}>
              Exporter la liste
            </Button>
            <Button leftIcon={<Icon name="add" size={16} />}>Ajouter un membre</Button>
          </>
        }
      />

      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            leftIcon="search"
            placeholder="Rechercher par nom, ID, téléphone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={statut} onChange={(e) => setStatut(e.target.value as MembreStatus | "")}>
            <option value="">Statut : tous</option>
            <option value="ACTIF">Actif</option>
            <option value="SUSPENDU">Suspendu</option>
            <option value="EXCLU">Exclu</option>
          </Select>
          <Select value={role} onChange={(e) => setRole(e.target.value as UserRole | "")}>
            <option value="">Rôle : tous</option>
            <option value="MEMBRE">Membre</option>
            <option value="TRESORIER">Trésorier</option>
            <option value="PRESIDENT">Président</option>
            <option value="SECRETAIRE">Secrétaire</option>
          </Select>
          <Select value={filiere} onChange={(e) => setFiliere(e.target.value)}>
            <option value="">Filière : toutes</option>
            <option value="Cacao">Cacao</option>
            <option value="Coton">Coton</option>
            <option value="Maraîcher">Maraîcher</option>
            <option value="Céréales">Céréales</option>
            <option value="Karité">Karité</option>
          </Select>
        </div>
      </Card>

      <Card noPadding>
        <DataTable<Membre>
          loading={query.isLoading}
          rows={query.data?.content ?? []}
          rowKey={(m) => m.id}
          onRowClick={(m) => navigate(`/membres/${m.id}`)}
          columns={columns}
          emptyMessage="Aucun membre trouvé"
        />
        <div className="p-4">
          <Pagination
            page={page}
            totalPages={query.data?.totalPages ?? 0}
            totalElements={query.data?.totalElements}
            pageSize={size}
            onPageChange={setPage}
          />
        </div>
      </Card>
    </>
  );
}

const columns: Column<Membre>[] = [
  {
    key: "nom",
    header: "Membre",
    render: (m) => (
      <div className="flex items-center gap-3">
        <Avatar name={`${m.prenom} ${m.nom}`} size={36} />
        <div className="min-w-0">
          <div className="text-body-sm font-semibold text-ink truncate">
            {m.prenom} {m.nom}
          </div>
          <div className="text-xs text-ink-muted truncate">{m.id}</div>
        </div>
      </div>
    ),
  },
  {
    key: "role",
    header: "Rôle",
    render: (m) => (
      <Badge tone={m.role === "PRESIDENT" ? "primary" : m.role === "TRESORIER" ? "purple" : "neutral"}>
        {ROLE_LABELS[m.role]}
      </Badge>
    ),
  },
  { key: "tel", header: "Téléphone", render: (m) => <span className="text-body-sm">{m.telephone}</span> },
  {
    key: "filiere",
    header: "Filière",
    render: (m) => (m.filiere ? <Badge tone="neutral">{m.filiere}</Badge> : <span className="text-ink-muted">—</span>),
  },
  {
    key: "cotisations",
    header: "Cotisations",
    align: "right",
    render: (m) => <span className="font-mono text-success text-body-sm">{formatFCFA(m.totalCotisations)}</span>,
  },
  {
    key: "prets",
    header: "Prêts",
    align: "right",
    render: (m) =>
      m.pretsEnCours > 0 ? (
        <span className="font-mono text-body-sm">{m.pretsEnCours}</span>
      ) : (
        <span className="text-ink-muted text-body-sm">Aucun</span>
      ),
  },
  { key: "statut", header: "Statut", render: (m) => <MembreStatusBadge status={m.statut} /> },
];
