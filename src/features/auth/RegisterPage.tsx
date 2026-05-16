import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button, Card, Checkbox, Icon, Input, Select } from "@/components/ui";
import { authApi, extractErrorMessage, setTokens } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { defaultRouteForRole } from "@/lib/roles";
import { cn } from "@/lib/utils";
import type { RegisterRequest } from "@/types";

type AccountType = "MEMBRE" | "GOUVERNEMENT";

interface MemberData {
  role: "MEMBRE" | "TRESORIER" | "PRESIDENT";
  prenom: string;
  nom: string;
  username: string;
  password: string;
  passwordConfirm: string;
  telephone: string;
  cni: string;
  cooperativeId: string;
  filiere: string;
  langue: string;
}

interface GovData {
  role: "GOUVERNEMENT" | "MINISTERE" | "AUDITEUR_EXT";
  organisation: string;
  poste: string;
  username: string;
  password: string;
  passwordConfirm: string;
  email: string;
  codeAcces: string;
  perimetreAudit: string[];
}

const REGIONS = ["Maritime", "Plateaux", "Centrale", "Kara", "Savanes"];
const FILIERES = ["Cacao", "Coton", "Maraîcher", "Céréales", "Karité", "Autre"];
const LANGUES = ["Français", "Ewe", "Kabiyè", "Moba"];

export function RegisterPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [memberData, setMemberData] = useState<MemberData>({
    role: "MEMBRE",
    prenom: "",
    nom: "",
    username: "",
    password: "",
    passwordConfirm: "",
    telephone: "",
    cni: "",
    cooperativeId: "",
    filiere: "Cacao",
    langue: "Français",
  });
  const [govData, setGovData] = useState<GovData>({
    role: "GOUVERNEMENT",
    organisation: "",
    poste: "",
    username: "",
    password: "",
    passwordConfirm: "",
    email: "",
    codeAcces: "",
    perimetreAudit: [],
  });
  const [conditions, setConditions] = useState({ cgu: false, exactitude: false, blockchain: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepper = (
    <div className="flex items-center gap-4">
      {[1, 2, 3].map((n, i) => (
        <div key={n} className="flex items-center gap-3">
          <div
            className={cn(
              "w-9 h-9 rounded-full border-2 flex items-center justify-center text-sm font-bold",
              step > n
                ? "bg-white text-primary border-white"
                : step === n
                  ? "bg-white/15 text-white border-white"
                  : "bg-transparent text-white/60 border-white/40",
            )}
          >
            {step > n ? <Icon name="check" size={16} /> : n}
          </div>
          {i < 2 && <div className="w-8 h-px bg-white/30" />}
        </div>
      ))}
    </div>
  );

  function nextFromStep1() {
    if (!accountType) return;
    setStep(2);
  }

  function validateStep2(): string | null {
    if (accountType === "MEMBRE") {
      if (!memberData.prenom || !memberData.nom) return "Renseignez prénom et nom";
      if (!memberData.username) return "Identifiant requis";
      if (memberData.password.length < 8) return "Mot de passe trop court (8 caractères min)";
      if (memberData.password !== memberData.passwordConfirm) return "Les mots de passe ne correspondent pas";
      if (!memberData.telephone) return "Téléphone requis";
      if (!memberData.cni) return "Numéro CNI requis";
      if (!memberData.cooperativeId) return "Sélectionnez votre coopérative";
    } else if (accountType === "GOUVERNEMENT") {
      if (!govData.organisation) return "Organisation requise";
      if (!govData.poste) return "Poste requis";
      if (!govData.username) return "Identifiant requis";
      if (!govData.email.includes("@")) return "Email invalide";
      if (!govData.codeAcces) return "Code d'accès requis";
      if (govData.password.length < 8) return "Mot de passe trop court";
      if (govData.password !== govData.passwordConfirm) return "Les mots de passe ne correspondent pas";
    }
    return null;
  }

  function nextFromStep2() {
    const e = validateStep2();
    if (e) {
      setError(e);
      return;
    }
    setError(null);
    setStep(3);
  }

  async function submit() {
    if (!conditions.cgu || !conditions.exactitude) {
      setError("Vous devez accepter les conditions et certifier les informations");
      return;
    }
    if (accountType === "MEMBRE" && !conditions.blockchain) {
      setError("Vous devez accepter l'enregistrement sur la blockchain");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const payload: RegisterRequest =
        accountType === "MEMBRE"
          ? {
              typeCompte: "MEMBRE",
              role: memberData.role,
              prenom: memberData.prenom,
              nom: memberData.nom,
              username: memberData.username,
              password: memberData.password,
              telephone: memberData.telephone,
              cni: memberData.cni,
              cooperativeId: memberData.cooperativeId,
              filiere: memberData.filiere,
              langue: memberData.langue,
            }
          : {
              typeCompte: "GOUVERNEMENT",
              role: govData.role,
              organisation: govData.organisation,
              poste: govData.poste,
              username: govData.username,
              password: govData.password,
              email: govData.email,
              codeAcces: govData.codeAcces,
              perimetreAudit: govData.perimetreAudit,
            };
      const data = await authApi.register(payload);
      setTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      toast.success("Compte créé avec succès");
      navigate(defaultRouteForRole(data.user.role), { replace: true });
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout leftRatio="2/5" stepper={stepper}>
      <h2 className="text-3xl font-bold text-ink">Créer un compte</h2>
      <p className="mt-2 text-ink-secondary">Rejoignez la plateforme CoopLedger</p>

      {error && (
        <div className="mt-6 flex items-start gap-2 rounded-btn bg-error-bg border-l-4 border-error px-4 py-3 text-body-sm text-error">
          <Icon name="error" size={18} />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <div className="mt-8 space-y-5">
          <div>
            <h3 className="text-h3">Qui êtes-vous ?</h3>
            <p className="text-body-sm text-ink-secondary mt-1">Sélectionnez votre type de compte</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(
              [
                {
                  type: "MEMBRE" as AccountType,
                  icon: "groups",
                  title: "Membre de coopérative",
                  desc: "Agriculteurs, présidents, trésoriers et membres des coopératives togolaises",
                },
                {
                  type: "GOUVERNEMENT" as AccountType,
                  icon: "account_balance",
                  title: "Gouvernement / Auditeur",
                  desc: "Ministère de l'Agriculture, auditeurs externes, organismes officiels",
                },
              ] as const
            ).map((card) => (
              <button
                key={card.type}
                type="button"
                onClick={() => setAccountType(card.type)}
                className={cn(
                  "relative text-center p-5 rounded-card border-2 transition-all",
                  accountType === card.type
                    ? "border-primary-accent bg-success-bg"
                    : "border-app-border bg-white hover:border-ink-muted",
                )}
              >
                {accountType === card.type && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase bg-primary-accent text-white px-2 py-0.5 rounded-badge">
                    <Icon name="check" size={12} />
                    Sélectionné
                  </span>
                )}
                <Icon
                  name={card.icon}
                  size={40}
                  className={cn("mx-auto mb-2", accountType === card.type ? "text-primary" : "text-ink-muted")}
                />
                <h4
                  className={cn(
                    "text-h3",
                    accountType === card.type ? "text-primary" : "text-ink",
                  )}
                >
                  {card.title}
                </h4>
                <p className="text-body-sm text-ink-secondary mt-1">{card.desc}</p>
              </button>
            ))}
          </div>

          <p className="text-body-sm text-ink-muted flex items-center gap-1.5">
            <Icon name="info" size={14} />
            Votre accès sera adapté à votre rôle.
          </p>

          <Button fullWidth size="lg" disabled={!accountType} onClick={nextFromStep1}>
            Continuer
          </Button>
        </div>
      )}

      {step === 2 && accountType === "MEMBRE" && (
        <MemberStep2
          data={memberData}
          onChange={setMemberData}
          onNext={nextFromStep2}
          onBack={() => setStep(1)}
        />
      )}

      {step === 2 && accountType === "GOUVERNEMENT" && (
        <GovStep2
          data={govData}
          onChange={setGovData}
          onNext={nextFromStep2}
          onBack={() => setStep(1)}
        />
      )}

      {step === 3 && (
        <div className="mt-8 space-y-5">
          <h3 className="text-h3">Vérification et confirmation</h3>
          <Card className="bg-app-bg" noPadding>
            <div className="p-5 space-y-2 text-body-sm">
              <SummaryRow label="Type de compte" value={accountType === "MEMBRE" ? "Membre" : "Gouvernement"} />
              {accountType === "MEMBRE" ? (
                <>
                  <SummaryRow label="Rôle" value={memberData.role} />
                  <SummaryRow label="Nom complet" value={`${memberData.prenom} ${memberData.nom}`} />
                  <SummaryRow label="Identifiant" value={memberData.username} />
                  <SummaryRow label="Téléphone" value={memberData.telephone} />
                  <SummaryRow label="Filière" value={memberData.filiere} />
                </>
              ) : (
                <>
                  <SummaryRow label="Rôle" value={govData.role} />
                  <SummaryRow label="Organisation" value={govData.organisation} />
                  <SummaryRow label="Poste" value={govData.poste} />
                  <SummaryRow label="Identifiant" value={govData.username} />
                  <SummaryRow label="Email" value={govData.email} />
                  <SummaryRow label="Périmètre" value={govData.perimetreAudit.join(", ") || "—"} />
                </>
              )}
            </div>
          </Card>

          <div className="space-y-3">
            <Checkbox
              label="J'accepte les conditions d'utilisation de CoopLedger"
              checked={conditions.cgu}
              onChange={(e) => setConditions({ ...conditions, cgu: e.target.checked })}
            />
            <Checkbox
              label="Je certifie que les informations fournies sont exactes"
              checked={conditions.exactitude}
              onChange={(e) => setConditions({ ...conditions, exactitude: e.target.checked })}
            />
            {accountType === "MEMBRE" && (
              <Checkbox
                label="J'accepte que mes données soient enregistrées sur la blockchain"
                checked={conditions.blockchain}
                onChange={(e) => setConditions({ ...conditions, blockchain: e.target.checked })}
              />
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(2)}>Retour</Button>
            <Button fullWidth onClick={submit} loading={submitting}>
              Créer mon compte
            </Button>
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-body-sm">
        Déjà inscrit ?{" "}
        <Link to="/login" className="text-primary font-semibold hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-app-border last:border-0 py-1.5">
      <span className="text-ink-muted">{label}</span>
      <span className="text-ink font-medium text-right truncate">{value}</span>
    </div>
  );
}

function MemberStep2({
  data,
  onChange,
  onNext,
  onBack,
}: {
  data: MemberData;
  onChange: (d: MemberData) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const update = <K extends keyof MemberData>(key: K, value: MemberData[K]) => onChange({ ...data, [key]: value });

  return (
    <div className="mt-8 space-y-5">
      <div>
        <h3 className="text-h3">Quel est votre rôle dans la coopérative ?</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              { v: "PRESIDENT", label: "Président", icon: "star", hint: "Premier responsable" },
              { v: "TRESORIER", label: "Trésorier", icon: "account_balance_wallet", hint: "Gestion des finances" },
              { v: "MEMBRE", label: "Membre", icon: "person", hint: "Membre standard" },
            ] as const
          ).map((role) => (
            <button
              key={role.v}
              type="button"
              onClick={() => update("role", role.v)}
              title={role.hint}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-full border text-body-sm font-medium transition-colors",
                data.role === role.v
                  ? "bg-success-bg border-primary-accent text-primary"
                  : "bg-white border-app-border text-ink-secondary hover:bg-app-hover",
              )}
            >
              <Icon name={role.icon} size={16} />
              {role.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-warning-bg border-l-4 border-warning rounded-btn p-3 text-body-sm flex gap-2">
        <Icon name="warning" size={18} className="text-warning shrink-0 mt-0.5" />
        <p>
          Le rôle de Président et Trésorier doit correspondre à votre élection officielle au sein de la
          coopérative. Ces droits peuvent être transférés après élection.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Prénom" value={data.prenom} onChange={(e) => update("prenom", e.target.value)} />
        <Input label="Nom" value={data.nom} onChange={(e) => update("nom", e.target.value)} />
      </div>

      <Input
        label="Identifiant de connexion"
        hint="Lettres et chiffres uniquement"
        value={data.username}
        onChange={(e) => update("username", e.target.value)}
      />

      <Input
        label="Téléphone"
        leftIcon="phone"
        placeholder="+228 …"
        value={data.telephone}
        onChange={(e) => update("telephone", e.target.value)}
      />

      <Input
        label="Numéro CNI"
        leftIcon="badge"
        value={data.cni}
        onChange={(e) => update("cni", e.target.value)}
      />

      <Input
        label="Coopérative"
        placeholder="Identifiant ou nom de la coopérative"
        leftIcon="apartment"
        value={data.cooperativeId}
        onChange={(e) => update("cooperativeId", e.target.value)}
      />

      <Select label="Filière agricole" value={data.filiere} onChange={(e) => update("filiere", e.target.value)}>
        {FILIERES.map((f) => (
          <option key={f}>{f}</option>
        ))}
      </Select>

      <Select label="Langue préférée" value={data.langue} onChange={(e) => update("langue", e.target.value)}>
        {LANGUES.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </Select>

      <div className="border-t border-app-border pt-5 space-y-4">
        <h4 className="text-h3">Sécurité du compte</h4>
        <Input
          label="Mot de passe"
          type="password"
          leftIcon="lock"
          value={data.password}
          onChange={(e) => update("password", e.target.value)}
          hint="Min. 8 caractères, avec majuscule, chiffre et caractère spécial"
        />
        <Input
          label="Confirmer le mot de passe"
          type="password"
          leftIcon="lock"
          value={data.passwordConfirm}
          onChange={(e) => update("passwordConfirm", e.target.value)}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>Retour</Button>
        <Button fullWidth onClick={onNext}>Continuer</Button>
      </div>
    </div>
  );
}

function GovStep2({
  data,
  onChange,
  onNext,
  onBack,
}: {
  data: GovData;
  onChange: (d: GovData) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const update = <K extends keyof GovData>(key: K, value: GovData[K]) => onChange({ ...data, [key]: value });
  const toggleRegion = (region: string) => {
    const set = new Set(data.perimetreAudit);
    if (set.has(region)) {
      set.delete(region);
    } else {
      set.add(region);
    }
    update("perimetreAudit", Array.from(set));
  };

  return (
    <div className="mt-8 space-y-5">
      <h3 className="text-h3">Informations de l'organisation</h3>

      <Select label="Rôle" value={data.role} onChange={(e) => update("role", e.target.value as GovData["role"])}>
        <option value="GOUVERNEMENT">Gouvernement</option>
        <option value="MINISTERE">Ministère</option>
        <option value="AUDITEUR_EXT">Auditeur externe</option>
      </Select>

      <Input
        label="Organisation"
        placeholder="Ex : Ministère de l'Agriculture"
        leftIcon="account_balance"
        value={data.organisation}
        onChange={(e) => update("organisation", e.target.value)}
      />
      <Input
        label="Poste / Fonction"
        value={data.poste}
        onChange={(e) => update("poste", e.target.value)}
      />
      <Input
        label="Identifiant de connexion"
        value={data.username}
        onChange={(e) => update("username", e.target.value)}
      />
      <Input
        label="Email officiel"
        type="email"
        leftIcon="mail"
        value={data.email}
        onChange={(e) => update("email", e.target.value)}
      />
      <Input
        label="Code d'accès institutionnel"
        leftIcon="vpn_key"
        hint="Code fourni par CoopLedger ou le Ministère"
        value={data.codeAcces}
        onChange={(e) => update("codeAcces", e.target.value)}
      />

      <div>
        <label className="text-label uppercase text-ink-muted block mb-2">Périmètre d'audit</label>
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((region) => {
            const selected = data.perimetreAudit.includes(region);
            return (
              <button
                key={region}
                type="button"
                onClick={() => toggleRegion(region)}
                className={cn(
                  "px-3 py-1.5 rounded-full border text-body-sm transition-colors",
                  selected
                    ? "bg-info-bg border-government text-government font-semibold"
                    : "bg-white border-app-border text-ink-secondary hover:bg-app-hover",
                )}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-info-bg border-l-4 border-government rounded-btn p-3 text-body-sm flex gap-2">
        <Icon name="info" size={18} className="text-government shrink-0 mt-0.5" />
        <p>
          L'accès gouvernement est en lecture seule. Vous pourrez consulter l'ensemble des activités des
          coopératives sans possibilité de modification.
        </p>
      </div>

      <div className="border-t border-app-border pt-5 space-y-4">
        <h4 className="text-h3">Sécurité du compte</h4>
        <Input
          label="Mot de passe"
          type="password"
          leftIcon="lock"
          value={data.password}
          onChange={(e) => update("password", e.target.value)}
        />
        <Input
          label="Confirmer le mot de passe"
          type="password"
          leftIcon="lock"
          value={data.passwordConfirm}
          onChange={(e) => update("passwordConfirm", e.target.value)}
        />
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={onBack}>Retour</Button>
        <Button fullWidth onClick={onNext}>Continuer</Button>
      </div>
    </div>
  );
}
