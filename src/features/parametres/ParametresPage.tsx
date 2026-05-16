import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BlockchainIndicator,
  Button,
  Card,
  CardHeader,
  Checkbox,
  Icon,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";
import { authApi, extractErrorMessage } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks";
import { ROLE_LABELS, canTransferRights } from "@/lib/roles";
import { cn } from "@/lib/utils";

type Tab = "compte" | "gouvernance" | "notifications" | "securite" | "apropos";

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "compte", label: "Profil & Compte", icon: "person" },
  { key: "gouvernance", label: "Gouvernance", icon: "shield" },
  { key: "notifications", label: "Notifications", icon: "notifications" },
  { key: "securite", label: "Sécurité", icon: "lock" },
  { key: "apropos", label: "À propos", icon: "info" },
];

export function ParametresPage() {
  const { tab } = useParams<{ tab?: Tab }>();
  const navigate = useNavigate();
  const current: Tab = TABS.some((t) => t.key === tab) ? (tab as Tab) : "compte";

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Gérez votre compte et la configuration" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <nav className="lg:col-span-3">
          <Card noPadding>
            <ul className="py-2">
              {TABS.map((t) => (
                <li key={t.key}>
                  <button
                    type="button"
                    onClick={() => navigate(`/parametres/${t.key}`)}
                    className={cn(
                      "w-full text-left px-5 py-3 inline-flex items-center gap-3 text-body-sm transition-colors",
                      current === t.key
                        ? "text-primary font-semibold bg-success-bg border-l-4 border-primary-accent"
                        : "text-ink-secondary hover:bg-app-headerBg",
                    )}
                  >
                    <Icon name={t.icon} size={18} />
                    {t.label}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </nav>

        <section className="lg:col-span-9 space-y-6">
          {current === "compte" && <CompteTab />}
          {current === "gouvernance" && <GouvernanceTab />}
          {current === "notifications" && <NotificationsTab />}
          {current === "securite" && <SecuriteTab />}
          {current === "apropos" && <AProposTab />}
        </section>
      </div>
    </>
  );
}

function CompteTab() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const change = useMutation({
    mutationFn: () => authApi.changePassword(current, next),
    onSuccess: () => {
      toast.success("Mot de passe modifié");
      setCurrent("");
      setNext("");
      setConfirm("");
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  return (
    <>
      <Card>
        <CardHeader title="Mon compte" />
        {user && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-body-sm">
            <Item label="Nom complet" value={`${user.prenom} ${user.nom}`} />
            <Item label="Identifiant" value={user.username} />
            <Item label="Rôle" value={ROLE_LABELS[user.role]} />
            <Item label="Email" value={user.email ?? "—"} />
            <Item label="Téléphone" value={user.telephone ?? "—"} />
            <Item label="Coopérative" value={user.cooperativeNom ?? user.organisation ?? "—"} />
          </dl>
        )}
        {canTransferRights(user?.role) && (
          <div className="mt-6 pt-4 border-t border-app-border">
            <Button variant="secondary" onClick={() => navigate("/transfert-droits")}>
              Transférer mes droits
            </Button>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="Changer mon mot de passe" />
        <div className="space-y-4 max-w-md">
          <Input
            label="Mot de passe actuel"
            type="password"
            leftIcon="lock"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <Input
            label="Nouveau mot de passe"
            type="password"
            leftIcon="lock_reset"
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
          <Input
            label="Confirmer le nouveau mot de passe"
            type="password"
            leftIcon="lock_reset"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={confirm && confirm !== next ? "Les mots de passe ne correspondent pas" : undefined}
          />
          <Button
            onClick={() => change.mutate()}
            loading={change.isPending}
            disabled={!current || !next || next !== confirm || next.length < 8}
          >
            Enregistrer
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Langue d'interface" />
        <Select containerClassName="max-w-xs">
          <option>Français</option>
          <option>Ewe</option>
          <option>Kabiyè</option>
          <option>Moba</option>
        </Select>
      </Card>
    </>
  );
}

function GouvernanceTab() {
  const [seuilObligatoire, setSeuilObligatoire] = useState(100_000);
  const [seuilOptionnel, setSeuilOptionnel] = useState(50_000);
  const [quorum, setQuorum] = useState(60);
  const [duree, setDuree] = useState(7);

  return (
    <>
      <Card>
        <CardHeader title="Configuration de la coopérative" />
        <div className="space-y-4 max-w-xl">
          <Input
            label="Seuil vote obligatoire (FCFA)"
            type="number"
            value={seuilObligatoire}
            onChange={(e) => setSeuilObligatoire(Number(e.target.value))}
          />
          <Input
            label="Seuil vote optionnel (FCFA)"
            type="number"
            value={seuilOptionnel}
            onChange={(e) => setSeuilOptionnel(Number(e.target.value))}
          />
          <div>
            <label className="text-label uppercase text-ink-muted block mb-2">
              Quorum minimum : <span className="text-ink font-semibold">{quorum}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={quorum}
              onChange={(e) => setQuorum(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <Select
            label="Durée max d'un vote"
            value={duree}
            onChange={(e) => setDuree(Number(e.target.value))}
            containerClassName="max-w-xs"
          >
            {[1, 3, 7, 14, 21, 30].map((d) => (
              <option key={d} value={d}>
                {d} jours
              </option>
            ))}
          </Select>
        </div>

        <div className="bg-warning-bg border-l-4 border-warning rounded-btn p-3 mt-5 flex gap-2 text-body-sm">
          <Icon name="info" size={18} className="text-warning shrink-0 mt-0.5" />
          <p>
            La modification de ces paramètres nécessite un vote <strong>VOTE_SEUILS</strong> approuvé
            par les membres.
          </p>
        </div>

        <Button className="mt-4" disabled>
          Enregistrer
        </Button>
      </Card>
    </>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    transactions: { push: true, email: true, sms: false },
    votes: { push: true, email: true, sms: false },
    alertes: { push: true, email: true, sms: true },
    rapports: { push: false, email: true, sms: false },
  });

  return (
    <Card>
      <CardHeader title="Préférences de notification" />
      <table className="w-full">
        <thead>
          <tr className="border-b border-app-border">
            <th className="text-left py-2 text-label uppercase text-ink-muted">Type</th>
            <th className="text-center py-2 text-label uppercase text-ink-muted">Push</th>
            <th className="text-center py-2 text-label uppercase text-ink-muted">Email</th>
            <th className="text-center py-2 text-label uppercase text-ink-muted">SMS</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(prefs).map(([key, value]) => (
            <tr key={key} className="border-b border-app-border last:border-0">
              <td className="py-3 text-body-sm capitalize">{key}</td>
              {(["push", "email", "sms"] as const).map((channel) => (
                <td key={channel} className="text-center">
                  <Checkbox
                    checked={value[channel]}
                    onChange={(e) =>
                      setPrefs({ ...prefs, [key]: { ...value, [channel]: e.target.checked } })
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Button className="mt-4">Enregistrer</Button>
    </Card>
  );
}

function SecuriteTab() {
  return (
    <>
      <Card>
        <CardHeader title="Journal des connexions" />
        <p className="text-body-sm text-ink-muted">Endpoint dédié à brancher côté backend.</p>
        <Button variant="danger" className="mt-4">
          Déconnecter tous les appareils
        </Button>
      </Card>
      <Card>
        <CardHeader title="Wallet Fabric" />
        <dl className="space-y-2 text-body-sm">
          <Item label="Certificat" value="Actif" />
          <Item label="Expire le" value="01/06/2027" />
          <Item label="MSP ID" value="CoopMSP" />
        </dl>
        <div className="mt-3"><BlockchainIndicator /></div>
      </Card>
    </>
  );
}

function AProposTab() {
  return (
    <Card>
      <CardHeader title="À propos de CoopLedger" />
      <p className="text-body text-ink-secondary">
        CoopLedger est une plateforme de transparence financière pour les coopératives agricoles du
        Togo, basée sur la blockchain Hyperledger Fabric.
      </p>
      <dl className="grid grid-cols-2 gap-2 mt-5 max-w-md text-body-sm">
        <Item label="Version" value="0.1.0" />
        <Item label="Réseau" value="Hyperledger Fabric 2.5" />
        <Item label="Hackathon" value="MIABE 2026" />
      </dl>
    </Card>
  );
}

function Item({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt className="text-label uppercase text-ink-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </>
  );
}
