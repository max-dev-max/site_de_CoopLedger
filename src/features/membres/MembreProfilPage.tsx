import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Avatar,
  Badge,
  BlockchainIndicator,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Icon,
  MembreStatusBadge,
  PageHeader,
  Skeleton,
  StatCard,
} from "@/components/ui";
import { Breadcrumb } from "@/components/layout";
import { membreApi } from "@/lib/api";
import { formatDate, formatFCFA } from "@/lib/formatters";
import { ROLE_LABELS } from "@/lib/roles";

export function MembreProfilPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["membre", id],
    queryFn: () => membreApi.get(id!),
    enabled: !!id,
  });

  if (query.isLoading) return <Skeleton height="400px" />;
  if (!query.data) {
    return (
      <EmptyState
        icon="person_off"
        title="Membre introuvable"
        action={<Button onClick={() => navigate("/membres")}>Retour à la liste</Button>}
      />
    );
  }
  const m = query.data;

  return (
    <>
      <Breadcrumb items={[{ label: "Membres", to: "/membres" }, { label: `${m.prenom} ${m.nom}` }]} />
      <PageHeader title={`${m.prenom} ${m.nom}`} subtitle={`ID ${m.id}`} badge={<MembreStatusBadge status={m.statut} />} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 space-y-6">
          <Card className="text-center">
            <Avatar name={`${m.prenom} ${m.nom}`} size={80} className="mx-auto mb-3" />
            <h2 className="text-h2 text-ink">{m.prenom} {m.nom}</h2>
            <div className="mt-2"><Badge tone="primary">{ROLE_LABELS[m.role]}</Badge></div>
            <div className="font-mono text-hash text-ink-muted mt-2">{m.id}</div>
            <p className="text-body-sm text-ink-secondary mt-3">Membre depuis {formatDate(m.dateAdhesion)}</p>
            <BlockchainIndicator className="mt-4" />
            <div className="mt-6 space-y-2">
              <Button fullWidth variant="secondary" leftIcon={<Icon name="edit" size={16} />}>Modifier</Button>
              {m.statut === "ACTIF" && (
                <Button fullWidth variant="secondary" className="text-warning border-warning">
                  Suspendre
                </Button>
              )}
              <Button fullWidth variant="danger">Exclure</Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Informations personnelles" />
            <ul className="space-y-3 text-body-sm">
              <Row icon="phone" label="Téléphone" value={m.telephone} />
              {m.email && <Row icon="mail" label="Email" value={m.email} />}
              {m.cni && <Row icon="badge" label="CNI" value={m.cni} />}
              {m.filiere && <Row icon="grass" label="Filière" value={m.filiere} />}
              {m.surface != null && <Row icon="square_foot" label="Surface" value={`${m.surface} ha`} />}
              {m.langue && <Row icon="language" label="Langue" value={m.langue} />}
            </ul>
          </Card>
        </aside>

        <section className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon="savings"
              iconTone="primary"
              label="Cotisations versées"
              value={formatFCFA(m.totalCotisations, false)}
            />
            <StatCard
              icon="how_to_vote"
              iconTone="purple"
              label="Votes"
              value={m.nbVotes}
              monoValue={false}
            />
            <StatCard
              icon="credit_card"
              iconTone="info"
              label="Prêts en cours"
              value={m.pretsEnCours}
              monoValue={false}
            />
            <StatCard
              icon="event_available"
              iconTone="warning"
              label="Ancienneté"
              value={`${new Date().getFullYear() - new Date(m.dateAdhesion).getFullYear()} ans`}
              monoValue={false}
            />
          </div>

          <Card>
            <CardHeader
              title="Activités récentes"
              actions={<span className="text-body-sm text-ink-muted">Vue rapide</span>}
            />
            <p className="text-body-sm text-ink-muted">
              Les historiques de transactions, votes et prêts du membre seront chargés depuis l'API
              dédiée. Pour l'instant, consultez les sections globales :
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/transactions?membre=${m.id}`)}
              >
                Voir ses transactions
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/votes?membre=${m.id}`)}>
                Voir ses votes
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/prets?membre=${m.id}`)}>
                Voir ses prêts
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </>
  );
}

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <li className="flex items-center gap-3">
      <Icon name={icon} size={18} className="text-ink-muted shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-xs text-ink-muted">{label}</div>
        <div className="text-ink truncate">{value}</div>
      </div>
    </li>
  );
}
