import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BlockchainIndicator,
  Button,
  Card,
  CardHeader,
  Icon,
  Modal,
  PageHeader,
  Skeleton,
  TransactionStatusBadge,
  TransactionTypeBadge,
} from "@/components/ui";
import { Breadcrumb } from "@/components/layout";
import { extractErrorMessage, transactionApi } from "@/lib/api";
import { formatDateTime, formatFCFA, formatHash } from "@/lib/formatters";
import { useAuth } from "@/features/auth/hooks";
import { canValidateTransactions } from "@/lib/roles";

export function TransactionDetailPage() {
  const { txId } = useParams<{ txId: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [motif, setMotif] = useState("");

  const query = useQuery({
    queryKey: ["transaction", txId],
    queryFn: () => transactionApi.get(txId!),
    enabled: !!txId,
  });

  const valider = useMutation({
    mutationFn: () => transactionApi.valider(txId!),
    onSuccess: (data) => {
      toast.success(`Transaction validée — ${formatHash(data.hashTx, 6, 6)}`);
      qc.invalidateQueries({ queryKey: ["transaction", txId] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const rejeter = useMutation({
    mutationFn: () => transactionApi.rejeter(txId!, motif),
    onSuccess: () => {
      toast.success("Transaction rejetée");
      setRejectOpen(false);
      qc.invalidateQueries({ queryKey: ["transaction", txId] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  if (query.isLoading) {
    return (
      <>
        <Skeleton height="200px" className="mb-6" />
        <Skeleton height="400px" />
      </>
    );
  }
  if (query.isError || !query.data) {
    return (
      <Card>
        <p className="text-error">Impossible de charger la transaction.</p>
        <Button className="mt-3" onClick={() => navigate("/transactions")}>
          Retour
        </Button>
      </Card>
    );
  }

  const tx = query.data;
  const isCredit = tx.type === "VENTE" || tx.type === "COTISATION";

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Tableau de bord", to: "/dashboard" },
          { label: "Transactions", to: "/transactions" },
          { label: `Détail ${formatHash(tx.txId, 6, 4)}` },
        ]}
      />
      <PageHeader title={tx.description} subtitle={`Transaction ${tx.txId}`} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Carte en-tête dégradé */}
          <Card className="bg-gradient-to-br from-primary to-primary-light text-white border-0">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <TransactionTypeBadge type={tx.type} />
              <TransactionStatusBadge status={tx.statut} />
            </div>
            <h2 className="text-2xl font-bold mb-1">{tx.description}</h2>
            {tx.categorie && <p className="text-white/80">{tx.categorie}</p>}
            <div className={`mt-6 font-mono text-4xl font-bold`}>
              {isCredit ? "+" : "-"}
              {formatFCFA(tx.montant)}
            </div>
          </Card>

          {/* Indicateur blockchain */}
          {tx.hashTx && (
            <BlockchainIndicator
              variant="banner"
              hash={tx.hashTx}
              label="Transaction vérifiée sur la blockchain"
            />
          )}

          {/* Infos détaillées */}
          <Card>
            <CardHeader title="Informations détaillées" />
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-body-sm">
              <InfoRow label="Date" value={formatDateTime(tx.date)} />
              <InfoRow label="Type" value={tx.type} />
              <InfoRow label="Catégorie" value={tx.categorie ?? "—"} />
              <InfoRow label="Initiateur" value={tx.initiateurNom ?? "—"} />
              <InfoRow label="Membre concerné" value={tx.membreNom ?? "—"} />
              <InfoRow label="Fournisseur" value={tx.fournisseur ?? "—"} />
              <InfoRow label="Acheteur" value={tx.acheteur ?? "—"} />
              <InfoRow label="N° de facture" value={tx.numeroFacture ?? "—"} mono />
              <InfoRow label="Bloc Fabric" value={tx.blockNumber?.toString() ?? "—"} mono />
              <InfoRow label="Hash de la transaction" value={formatHash(tx.hashTx, 8, 8)} mono />
            </dl>
          </Card>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader title="Actions" />
            <div className="space-y-3">
              {canValidateTransactions(user?.role) && tx.statut === "EN_ATTENTE" && (
                <>
                  <Button
                    fullWidth
                    leftIcon={<Icon name="check_circle" size={18} />}
                    loading={valider.isPending}
                    onClick={() => valider.mutate()}
                  >
                    Valider la transaction
                  </Button>
                  <Button
                    fullWidth
                    variant="danger"
                    leftIcon={<Icon name="cancel" size={18} />}
                    onClick={() => setRejectOpen(true)}
                  >
                    Rejeter
                  </Button>
                </>
              )}
              <Button fullWidth variant="secondary" leftIcon={<Icon name="download" size={18} />}>
                Télécharger le rapport
              </Button>
              {tx.voteId && (
                <Button
                  fullWidth
                  variant="ghost"
                  leftIcon={<Icon name="how_to_vote" size={18} />}
                  onClick={() => navigate(`/votes/${tx.voteId}`)}
                >
                  Voir le vote associé
                </Button>
              )}
            </div>
          </Card>

          {tx.hashDocument && (
            <Card>
              <CardHeader title="Document justificatif" />
              <div className="text-body-sm text-ink-secondary mb-3">Hash SHA-256</div>
              <div className="font-mono text-hash text-ink mb-4">{formatHash(tx.hashDocument, 8, 8)}</div>
              <Button fullWidth variant="secondary" leftIcon={<Icon name="verified" size={18} />}>
                Vérifier l'authenticité
              </Button>
            </Card>
          )}
        </aside>
      </div>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Rejeter la transaction"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              loading={rejeter.isPending}
              disabled={!motif.trim()}
              onClick={() => rejeter.mutate()}
            >
              Confirmer le rejet
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-secondary mb-3">
          Indiquez le motif du rejet (visible sur la blockchain).
        </p>
        <textarea
          className="w-full border border-app-border rounded-btn px-3 py-2 text-body min-h-[100px]"
          placeholder="Motif…"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
        />
      </Modal>
    </>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <>
      <dt className="text-ink-muted uppercase text-label">{label}</dt>
      <dd className={mono ? "font-mono text-ink" : "text-ink"}>{value}</dd>
    </>
  );
}
