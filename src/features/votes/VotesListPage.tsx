import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  DataTable,
  Icon,
  PageHeader,
  Pagination,
  Select,
  VoteStatusBadge,
  type Column,
} from "@/components/ui";
import { voteApi } from "@/lib/api";
import { formatDateTime, formatFCFA, formatRelative } from "@/lib/formatters";
import type { Vote, VoteStatus } from "@/types";

export function VotesListPage() {
  const navigate = useNavigate();
  const [statut, setStatut] = useState<VoteStatus | "">("");
  const [page, setPage] = useState(0);
  const size = 25;

  const query = useQuery({
    queryKey: ["votes", statut, page],
    queryFn: () => voteApi.list({ statut, page, size }),
  });

  return (
    <>
      <PageHeader
        title="Votes & propositions"
        subtitle="Décisions collectives de la coopérative"
        actions={
          <Button leftIcon={<Icon name="add" size={16} />} onClick={() => navigate("/votes/nouveau")}>
            Créer une proposition
          </Button>
        }
      />

      <Card className="mb-6">
        <div className="flex flex-wrap gap-3 items-end">
          <Select
            label="Statut"
            value={statut}
            onChange={(e) => {
              setStatut(e.target.value as VoteStatus | "");
              setPage(0);
            }}
            containerClassName="w-48"
          >
            <option value="">Tous</option>
            <option value="ACTIVE">Actifs</option>
            <option value="CLOTUREE">Clôturés</option>
            <option value="APPROUVE">Approuvés</option>
            <option value="REJETE">Rejetés</option>
          </Select>
        </div>
      </Card>

      <Card noPadding>
        <DataTable<Vote>
          loading={query.isLoading}
          rows={query.data?.content ?? []}
          rowKey={(v) => v.voteId}
          onRowClick={(v) => navigate(`/votes/${v.voteId}`)}
          columns={columns}
          emptyMessage="Aucun vote"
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

const columns: Column<Vote>[] = [
  {
    key: "titre",
    header: "Proposition",
    render: (v) => (
      <div>
        <div className="text-body-sm text-ink font-medium line-clamp-1">{v.titre}</div>
        <div className="text-xs text-ink-muted">{v.type}</div>
      </div>
    ),
  },
  {
    key: "initiateur",
    header: "Initiateur",
    render: (v) => <span className="text-body-sm">{v.initiateurNom}</span>,
  },
  {
    key: "montant",
    header: "Montant",
    align: "right",
    render: (v) =>
      v.montantPropose ? (
        <span className="font-mono text-amount-md text-ink">{formatFCFA(v.montantPropose)}</span>
      ) : (
        <span className="text-ink-muted">—</span>
      ),
  },
  {
    key: "cloture",
    header: "Clôture",
    render: (v) => (
      <div>
        <div className="text-body-sm">{formatDateTime(v.dateCloture)}</div>
        <div className="text-xs text-ink-muted">{formatRelative(v.dateCloture)}</div>
      </div>
    ),
  },
  { key: "statut", header: "Statut", render: (v) => <VoteStatusBadge status={v.statut} /> },
];
