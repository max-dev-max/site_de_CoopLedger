import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Avatar,
  Badge,
  BlockchainIndicator,
  Button,
  Card,
  CardHeader,
  Checkbox,
  Icon,
  PageHeader,
  ProgressBar,
  Skeleton,
  VoteStatusBadge,
} from "@/components/ui";
import { Breadcrumb } from "@/components/layout";
import { extractErrorMessage, voteApi } from "@/lib/api";
import { formatDateTime, formatFCFA, formatHash, formatRelative } from "@/lib/formatters";
import type { Decision } from "@/types";

export function VoteDetailPage() {
  const { voteId } = useParams<{ voteId: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [accept, setAccept] = useState(false);

  const resultat = useQuery({
    queryKey: ["vote", voteId, "resultat"],
    queryFn: () => voteApi.resultat(voteId!),
    enabled: !!voteId,
    refetchInterval: 30_000,
  });
  const monVote = useQuery({
    queryKey: ["vote", voteId, "mon-vote"],
    queryFn: () => voteApi.monVote(voteId!),
    enabled: !!voteId,
  });

  const voter = useMutation({
    mutationFn: (decision: Decision) => voteApi.voter(voteId!, decision),
    onSuccess: (b) => {
      toast.success(`Vote enregistré — ${formatHash(b.hashTx, 6, 6)}`);
      qc.invalidateQueries({ queryKey: ["vote", voteId] });
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  if (resultat.isLoading) return <Skeleton height="400px" />;
  if (!resultat.data) {
    return (
      <Card>
        <p>Vote introuvable.</p>
        <Button className="mt-3" onClick={() => navigate("/votes")}>Retour</Button>
      </Card>
    );
  }

  const { vote, pour, contre, abstention, totalVotants, totalEligibles, tauxParticipation, seuilRequis, bulletins } =
    resultat.data;

  const totalDecisions = Math.max(1, pour + contre + abstention);
  const pourPct = (pour / totalDecisions) * 100;
  const contrePct = (contre / totalDecisions) * 100;
  const absPct = (abstention / totalDecisions) * 100;

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Tableau de bord", to: "/dashboard" },
          { label: "Votes", to: "/votes" },
          { label: vote.titre },
        ]}
      />

      <PageHeader
        title={vote.titre}
        subtitle={`Initié par ${vote.initiateurNom}`}
        badge={<VoteStatusBadge status={vote.statut} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Métriques */}
          <Card>
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-x divide-app-border">
              <Metric label="Montant proposé" value={vote.montantPropose ? formatFCFA(vote.montantPropose) : "—"} mono />
              <Metric label="Catégorie" value={vote.categorie ?? vote.type} icon="category" />
              <Metric label="Clôture" value={formatDateTime(vote.dateCloture)} icon="event" />
            </div>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader title="Description de la proposition" />
            <p className="text-body text-ink whitespace-pre-line">{vote.description}</p>
          </Card>

          {/* Registre de transparence */}
          <Card noPadding>
            <div className="p-6">
              <CardHeader
                title="Registre de transparence"
                actions={
                  <button
                    type="button"
                    onClick={() => toast.info("Lien blockchain explorer à brancher")}
                    className="text-body-sm text-primary font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Voir sur la blockchain
                    <Icon name="open_in_new" size={14} />
                  </button>
                }
              />
            </div>
            {bulletins.length === 0 ? (
              <div className="text-center text-ink-muted py-10">Aucun vote pour l'instant</div>
            ) : (
              <ul className="divide-y divide-app-border">
                {bulletins.map((b) => (
                  <li key={b.bulletinId} className="flex items-center gap-4 px-6 py-3">
                    <Avatar name={`${b.votant.prenom} ${b.votant.nom}`} size={36} />
                    <div className="flex-1 min-w-0">
                      <div className="text-body-sm font-medium text-ink">
                        {b.votant.prenom} {b.votant.nom}
                      </div>
                      <div className="text-xs text-ink-muted">{formatRelative(b.horodatage)}</div>
                    </div>
                    <DecisionBadge decision={b.decision} />
                    <span className="font-mono text-hash text-ink-muted hidden md:inline">
                      {formatHash(b.hashTx)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          {vote.statut === "ACTIVE" && <Countdown endDate={vote.dateCloture} />}

          <Card>
            <CardHeader title="Résultats en direct" />
            <div className="space-y-4">
              <DecisionGauge icon="thumb_up" label="POUR" pct={pourPct} tone="success" />
              <DecisionGauge icon="thumb_down" label="CONTRE" pct={contrePct} tone="error" />
              <DecisionGauge icon="do_not_disturb_on" label="ABSTENTION" pct={absPct} tone="neutral" />
              <div className="border-t border-app-border pt-4">
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-semibold text-ink">Participation</span>
                  <span className="font-mono text-ink">
                    {tauxParticipation.toFixed(0)}% ({totalVotants}/{totalEligibles})
                  </span>
                </div>
                <ProgressBar
                  value={tauxParticipation}
                  tone={tauxParticipation >= seuilRequis ? "success" : tauxParticipation >= seuilRequis * 0.7 ? "warning" : "error"}
                  threshold={seuilRequis}
                />
                <p className="text-xs text-ink-muted mt-1">Seuil requis : {seuilRequis}%</p>
              </div>
            </div>
          </Card>

          {vote.statut === "ACTIVE" && !monVote.data && (
            <Card>
              <CardHeader title="Votez" />
              <Checkbox
                label="Je comprends que ce vote est irrévocable sur la blockchain"
                checked={accept}
                onChange={(e) => setAccept(e.target.checked)}
              />
              <div className="mt-4 space-y-2">
                <Button
                  fullWidth
                  disabled={!accept}
                  loading={voter.isPending}
                  leftIcon={<Icon name="thumb_up" size={18} />}
                  onClick={() => voter.mutate("POUR")}
                >
                  Voter pour la proposition
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  disabled={!accept}
                  loading={voter.isPending}
                  leftIcon={<Icon name="thumb_down" size={18} />}
                  className="border-error text-error hover:bg-error-bg"
                  onClick={() => voter.mutate("CONTRE")}
                >
                  Voter contre
                </Button>
                <button
                  type="button"
                  disabled={!accept}
                  onClick={() => voter.mutate("ABSTENTION")}
                  className="w-full text-center text-body-sm text-ink-muted hover:text-ink py-2 disabled:opacity-50"
                >
                  S'abstenir de ce vote
                </button>
              </div>
            </Card>
          )}

          {monVote.data && (
            <BlockchainIndicator
              variant="banner"
              hash={monVote.data.hashTx}
              label={`Votre vote : ${monVote.data.decision}`}
            />
          )}
        </aside>
      </div>
    </>
  );
}

function Metric({ label, value, mono, icon }: { label: string; value: string; mono?: boolean; icon?: string }) {
  return (
    <div className="px-4 first:pl-0 last:pr-0 py-2">
      <div className="text-label uppercase text-ink-muted mb-1">{label}</div>
      <div className={`text-h2 text-ink flex items-center gap-2 ${mono ? "font-mono" : ""}`}>
        {icon && <Icon name={icon} size={20} className="text-ink-muted" />}
        {value}
      </div>
    </div>
  );
}

function DecisionGauge({
  icon,
  label,
  pct,
  tone,
}: {
  icon: string;
  label: string;
  pct: number;
  tone: "success" | "error" | "neutral";
}) {
  const toneColor = tone === "success" ? "text-success" : tone === "error" ? "text-error" : "text-ink-muted";
  return (
    <div>
      <div className="flex items-center justify-between mb-1 text-body-sm font-semibold">
        <span className={`inline-flex items-center gap-2 ${toneColor}`}>
          <Icon name={icon} size={16} />
          {label}
        </span>
        <span className="text-ink">{pct.toFixed(0)}%</span>
      </div>
      <ProgressBar
        value={pct}
        tone={tone === "success" ? "success" : tone === "error" ? "error" : "neutral"}
        height={10}
      />
    </div>
  );
}

function DecisionBadge({ decision }: { decision: Decision }) {
  if (decision === "POUR") return <Badge tone="success">Pour</Badge>;
  if (decision === "CONTRE") return <Badge tone="error">Contre</Badge>;
  return <Badge tone="neutral">Abstention</Badge>;
}

function Countdown({ endDate }: { endDate: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const diff = useMemo(() => new Date(endDate).getTime() - now, [endDate, now]);
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);

  return (
    <div className="rounded-card border-2 border-secondary bg-warning-bg p-5 text-center">
      <div className="text-label uppercase text-warning mb-1">Temps restant</div>
      <div className="font-mono text-3xl font-bold text-warning">
        {days}j {hours}h
      </div>
    </div>
  );
}
