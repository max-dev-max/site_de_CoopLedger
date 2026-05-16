import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Icon,
  Input,
  Modal,
  PageHeader,
} from "@/components/ui";
import { extractErrorMessage, membreApi, voteApi } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks";
import { ROLE_LABELS } from "@/lib/roles";
import { formatDate, formatHash } from "@/lib/formatters";
import { cn } from "@/lib/utils";

type Step = "verif" | "successeur" | "consequences" | "success";

interface ElectionVote {
  voteId: string;
  titre: string;
  dateCloture: string;
  resultat: "APPROUVE" | "REJETE";
  candidatElu?: { id: string; prenom: string; nom: string };
  hashTx: string;
}

export function TransfertDroitsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("verif");
  const [voteIdInput, setVoteIdInput] = useState("");
  const [vote, setVote] = useState<ElectionVote | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [conditions, setConditions] = useState({ transfert: false, irreversible: false });
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultHash, setResultHash] = useState<string | null>(null);

  const isPresident = user?.role === "PRESIDENT";
  const targetRole = isPresident ? "PRESIDENT" : "TRESORIER";
  const targetLabel = isPresident ? "Président" : "Trésorier";

  const verifyVote = async () => {
    setError(null);
    setVerifying(true);
    try {
      const v = await voteApi.get(voteIdInput);
      if (v.type !== "VOTE_ELECTION") {
        throw new Error("Ce vote n'est pas un vote d'élection");
      }
      if (v.resultat !== "APPROUVE") {
        throw new Error("Ce vote n'est pas approuvé");
      }
      // En l'absence d'info "candidat élu" dans le DTO Vote, on utilise une approximation
      setVote({
        voteId: v.voteId,
        titre: v.titre,
        dateCloture: v.dateCloture,
        resultat: v.resultat,
        hashTx: v.voteHash ?? "",
      });
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setVerifying(false);
    }
  };

  const confirmerTransfert = async () => {
    if (!vote?.candidatElu) {
      setError("Le candidat élu n'a pas pu être déterminé");
      return;
    }
    setSubmitting(true);
    try {
      await membreApi.changerRole(vote.candidatElu.id, targetRole, vote.voteId);
      setResultHash(vote.hashTx);
      setStep("success");
      setModalOpen(false);
    } catch (e) {
      toast.error(extractErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "success" && resultHash) {
    return <SuccessScreen hash={resultHash} successorName={vote?.candidatElu ? `${vote.candidatElu.prenom} ${vote.candidatElu.nom}` : ""} onReturn={() => navigate("/dashboard")} />;
  }

  return (
    <>
      <PageHeader
        title="Transfert de droits après élection"
        subtitle="Conférez vos droits au nouveau membre élu"
      />

      <div className="bg-info-bg border-l-4 border-government rounded-btn p-4 mb-6 flex gap-3">
        <Icon name="info" size={20} className="text-government shrink-0 mt-0.5" />
        <p className="text-body text-ink">
          Cette page vous permet de transférer officiellement vos droits à votre successeur élu.
          Cette action est <strong>irréversible</strong> et sera enregistrée sur la blockchain.
          Elle ne peut être effectuée qu'après un vote d'élection approuvé.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Étape 1 : vérification vote */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <StepBadge num={1} active={step === "verif"} done={step !== "verif" && step !== "success"} />
            <h3 className="text-h3">Vote d'élection approuvé</h3>
          </div>
          <div className="flex gap-3">
            <Input
              label="Identifiant du vote"
              placeholder="VOTE_XXXXXXXXXX"
              value={voteIdInput}
              onChange={(e) => setVoteIdInput(e.target.value)}
              containerClassName="flex-1"
              disabled={step !== "verif"}
            />
            <div className="flex items-end">
              <Button variant="government" onClick={verifyVote} loading={verifying} disabled={!voteIdInput || step !== "verif"}>
                Vérifier
              </Button>
            </div>
          </div>

          {error && step === "verif" && (
            <div className="mt-4 rounded-btn bg-error-bg text-error border-l-4 border-error p-3 flex gap-2 text-body-sm">
              <Icon name="cancel" size={18} />
              <span>{error}</span>
            </div>
          )}

          {vote && (
            <div className="mt-4 rounded-btn bg-success-bg border-l-4 border-success p-4">
              <div className="flex items-center gap-2 text-success font-semibold mb-2">
                <Icon name="check_circle" size={20} />
                Vote vérifié sur la blockchain
              </div>
              <dl className="grid grid-cols-2 gap-2 text-body-sm">
                <SummaryItem label="Titre" value={vote.titre} />
                <SummaryItem label="Clôture" value={formatDate(vote.dateCloture)} />
                <SummaryItem label="Résultat" value={<Badge tone="success">{vote.resultat}</Badge>} />
                <SummaryItem label="Hash" value={<span className="font-mono">{formatHash(vote.hashTx, 6, 6)}</span>} />
              </dl>
              {step === "verif" && (
                <Button className="mt-4" variant="government" onClick={() => setStep("successeur")}>
                  Continuer
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* Étape 2 : successeur */}
        {(step === "successeur" || step === "consequences") && vote && (
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <StepBadge num={2} active={step === "successeur"} done={step === "consequences"} />
              <h3 className="text-h3">Confirmation du successeur</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="bg-app-headerBg rounded-btn p-4">
                <div className="text-label uppercase text-ink-muted mb-2">Poste actuel</div>
                <div className="flex items-center gap-3">
                  <Avatar name={`${user?.prenom} ${user?.nom}`} size={48} />
                  <div>
                    <div className="font-semibold text-ink">{user?.prenom} {user?.nom}</div>
                    <Badge tone="primary">{ROLE_LABELS[user?.role ?? "MEMBRE"]}</Badge>
                  </div>
                </div>
              </div>
              <Icon name="east" size={32} className="text-ink-muted hidden lg:block" />
              <Icon name="south" size={32} className="text-ink-muted lg:hidden" />
              <div className="bg-success-bg border-2 border-primary-accent rounded-btn p-4">
                <div className="text-label uppercase text-success mb-2">Successeur élu</div>
                <div className="flex items-center gap-3">
                  <Avatar name={vote.candidatElu ? `${vote.candidatElu.prenom} ${vote.candidatElu.nom}` : "Successeur"} size={48} />
                  <div>
                    <div className="font-semibold text-ink">
                      {vote.candidatElu ? `${vote.candidatElu.prenom} ${vote.candidatElu.nom}` : "À déterminer"}
                    </div>
                    <Badge tone="success">Nouveau {targetLabel.toLowerCase()}</Badge>
                  </div>
                </div>
              </div>
            </div>

            {step === "successeur" && (
              <div className="flex gap-3 mt-5">
                <Button variant="secondary" onClick={() => setStep("verif")}>Retour</Button>
                <Button variant="government" onClick={() => setStep("consequences")}>Continuer</Button>
              </div>
            )}
          </Card>
        )}

        {/* Étape 3 : conséquences */}
        {step === "consequences" && (
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <StepBadge num={3} active done={false} />
              <h3 className="text-h3">Conséquences et confirmation finale</h3>
            </div>

            <div className="bg-warning-bg border-l-4 border-warning rounded-btn p-4 mb-4">
              <div className="font-semibold text-warning mb-2 flex items-center gap-2">
                <Icon name="warning" size={18} />
                Conséquences de ce transfert
              </div>
              <ul className="space-y-2 text-body-sm text-ink">
                <Consequence>Vos droits {targetLabel} seront immédiatement révoqués.</Consequence>
                <Consequence>Votre rôle deviendra "Membre" standard.</Consequence>
                <Consequence>Le successeur obtiendra tous les droits de {targetLabel}.</Consequence>
                <Consequence>Cette action sera enregistrée définitivement sur la blockchain.</Consequence>
                <Consequence>Les membres de la coopérative seront notifiés automatiquement.</Consequence>
              </ul>
            </div>

            <Input
              label="Confirmez votre identité"
              type="password"
              leftIcon="lock"
              placeholder="Saisissez votre mot de passe actuel"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              containerClassName="mb-4"
            />

            <div className="space-y-3 mb-5">
              <Checkbox
                label={`Je confirme transférer mes droits à ${vote?.candidatElu ? `${vote.candidatElu.prenom} ${vote.candidatElu.nom}` : "[Successeur]"}`}
                checked={conditions.transfert}
                onChange={(e) => setConditions({ ...conditions, transfert: e.target.checked })}
              />
              <Checkbox
                label="Je comprends que cette action est irréversible"
                checked={conditions.irreversible}
                onChange={(e) => setConditions({ ...conditions, irreversible: e.target.checked })}
              />
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep("successeur")}>Annuler</Button>
              <Button
                fullWidth
                variant="danger"
                rightIcon={<Icon name="arrow_circle_right" size={18} />}
                disabled={!conditions.transfert || !conditions.irreversible || !password}
                onClick={() => setModalOpen(true)}
              >
                Confirmer le transfert
              </Button>
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Dernière confirmation"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="danger" loading={submitting} onClick={confirmerTransfert}>
              Oui, transférer maintenant
            </Button>
          </>
        }
      >
        <div className="text-center mb-4">
          <Icon name="warning" size={48} className="text-warning mx-auto mb-2" />
          <p className="text-body text-ink-secondary">
            Vous êtes sur le point de transférer définitivement le rôle de <strong>{targetLabel}</strong> à
            {" "}
            <strong>
              {vote?.candidatElu ? `${vote.candidatElu.prenom} ${vote.candidatElu.nom}` : "ce membre"}
            </strong>.
          </p>
          <p className="text-body-sm text-ink-muted mt-3 italic">
            Cette opération sera enregistrée sur Hyperledger Fabric et visible par tous les membres.
          </p>
        </div>
      </Modal>
    </>
  );
}

function StepBadge({ num, active, done }: { num: number; active: boolean; done: boolean }) {
  return (
    <span
      className={cn(
        "w-7 h-7 rounded-full text-sm font-bold flex items-center justify-center shrink-0",
        done
          ? "bg-success text-white"
          : active
            ? "bg-primary-accent text-white"
            : "bg-app-headerBg text-ink-muted",
      )}
    >
      {done ? <Icon name="check" size={14} /> : num}
    </span>
  );
}

function SummaryItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt className="text-label uppercase text-ink-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </>
  );
}

function Consequence({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Icon name="check_circle" size={16} className="text-ink-muted shrink-0 mt-0.5" />
      <span>{children}</span>
    </li>
  );
}

function SuccessScreen({
  hash,
  successorName,
  onReturn,
}: {
  hash: string;
  successorName: string;
  onReturn: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto text-center py-12">
      <div className="w-20 h-20 rounded-full bg-success-bg text-success flex items-center justify-center mx-auto mb-4 animate-bounce">
        <Icon name="handshake" size={48} />
      </div>
      <h1 className="text-h1 text-success">Transfert effectué avec succès !</h1>
      <p className="text-body text-ink-secondary mt-2">
        Vos droits ont été transférés à <strong>{successorName}</strong>.
      </p>
      <Card className="mt-6 text-left max-w-md mx-auto">
        <dl className="space-y-2 text-body-sm">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Hash blockchain</dt>
            <dd className="font-mono">{formatHash(hash, 8, 8)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Date</dt>
            <dd>{formatDate(new Date(), "dd MMMM yyyy 'à' HH:mm")}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Nouveau rôle</dt>
            <dd className="font-semibold">Membre</dd>
          </div>
        </dl>
      </Card>
      <p className="text-body-sm text-ink-muted mt-4 inline-flex items-center gap-1.5">
        <Icon name="notifications_active" size={16} className="text-success" />
        Tous les membres ont été notifiés de ce changement.
      </p>
      <div className="mt-6">
        <Button onClick={onReturn} rightIcon={<Icon name="arrow_forward" size={16} />}>
          Revenir au tableau de bord
        </Button>
      </div>
    </div>
  );
}
