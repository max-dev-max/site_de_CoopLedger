import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Button,
  Card,
  DataTable,
  Icon,
  Input,
  LoanStatusBadge,
  Modal,
  PageHeader,
  Pagination,
  ProgressBar,
  Select,
  StatCard,
  type Column,
} from "@/components/ui";
import { extractErrorMessage, pretApi } from "@/lib/api";
import { formatDate, formatFCFA } from "@/lib/formatters";
import type { LoanStatus, Pret } from "@/types";

export function PretsPage() {
  const qc = useQueryClient();
  const [statut, setStatut] = useState<LoanStatus | "">("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Pret | null>(null);
  const [montant, setMontant] = useState("");
  const size = 25;

  const stats = useQuery({ queryKey: ["prets", "stats"], queryFn: pretApi.stats });
  const query = useQuery({
    queryKey: ["prets", statut, page],
    queryFn: () => pretApi.list({ statut, page, size }),
  });

  const rembourser = useMutation({
    mutationFn: () => pretApi.rembourser(selected!.loanId, Number(montant)),
    onSuccess: () => {
      toast.success("Remboursement enregistré");
      setSelected(null);
      setMontant("");
      qc.invalidateQueries({ queryKey: ["prets"] });
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  return (
    <>
      <PageHeader
        title="Prêts"
        subtitle="Suivi des prêts accordés aux membres"
        actions={
          <Button leftIcon={<Icon name="add" size={16} />}>
            Accorder un prêt
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon="credit_card"
          iconTone="info"
          label="En cours"
          value={stats.data?.enCours ?? 0}
          monoValue={false}
        />
        <StatCard
          icon="task_alt"
          iconTone="primary"
          label="Soldés"
          value={stats.data?.soldes ?? 0}
          monoValue={false}
        />
        <StatCard
          icon="error"
          iconTone="error"
          label="En défaut"
          value={stats.data?.enDefaut ?? 0}
          monoValue={false}
        />
        <StatCard
          icon="account_balance"
          iconTone="warning"
          label="Total accordé"
          value={formatFCFA(stats.data?.total ?? 0, false)}
        />
      </div>

      <Card className="mb-6">
        <Select
          label="Statut"
          value={statut}
          onChange={(e) => {
            setStatut(e.target.value as LoanStatus | "");
            setPage(0);
          }}
          containerClassName="w-48"
        >
          <option value="">Tous</option>
          <option value="EN_COURS">En cours</option>
          <option value="SOLDE">Soldés</option>
          <option value="EN_DEFAUT">En défaut</option>
          <option value="EN_ATTENTE">En attente</option>
        </Select>
      </Card>

      <Card noPadding>
        <DataTable<Pret>
          loading={query.isLoading}
          rows={query.data?.content ?? []}
          rowKey={(p) => p.loanId}
          columns={makeColumns(setSelected)}
          emptyMessage="Aucun prêt"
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

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Enregistrer un remboursement"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Annuler</Button>
            <Button
              onClick={() => rembourser.mutate()}
              loading={rembourser.isPending}
              disabled={!montant || Number(montant) <= 0}
            >
              Confirmer
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-body text-ink-secondary">
              Prêt de <strong>{selected.membreNom}</strong> — restant dû :{" "}
              <span className="font-mono">{formatFCFA(selected.montant - selected.montantRembourse)}</span>
            </p>
            <Input
              label="Montant remboursé (FCFA)"
              type="number"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </>
  );
}

function makeColumns(onRembourser: (p: Pret) => void): Column<Pret>[] {
  return [
    {
      key: "membre",
      header: "Membre",
      render: (p) => <span className="text-ink font-medium">{p.membreNom}</span>,
    },
    {
      key: "montant",
      header: "Montant",
      align: "right",
      render: (p) => <span className="font-mono">{formatFCFA(p.montant)}</span>,
    },
    {
      key: "progress",
      header: "Remboursement",
      render: (p) => {
        const pct = p.montant > 0 ? (p.montantRembourse / p.montant) * 100 : 0;
        return (
          <div className="min-w-[140px]">
            <ProgressBar value={pct} tone={p.statut === "EN_DEFAUT" ? "error" : "primary"} />
            <div className="text-xs text-ink-muted mt-1">
              {formatFCFA(p.montantRembourse)} / {formatFCFA(p.montant)}
            </div>
          </div>
        );
      },
    },
    {
      key: "echeance",
      header: "Échéance",
      render: (p) => <span className="text-body-sm">{formatDate(p.dateEcheance)}</span>,
    },
    { key: "statut", header: "Statut", render: (p) => <LoanStatusBadge status={p.statut} /> },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (p) =>
        p.statut === "EN_COURS" ? (
          <Button size="sm" variant="secondary" onClick={() => onRembourser(p)}>
            Rembourser
          </Button>
        ) : null,
    },
  ];
}
