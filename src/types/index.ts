import type { UserRole } from "@/lib/roles";

export type ID = string;

// ===== Réponse API standard (wrapper backend) =====

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// ===== Auth =====

export interface User {
  id?: ID;
  memberId: string;
  username: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  role: UserRole;
  cooperativeId?: ID;
  cooperativeNom?: string;
  organisation?: string;
  languePreferee?: string;
  niveauAlphabetisation?: string;
  actif?: boolean;
  mustChangePassword?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Réponse du backend AuthController.login/register
 * Le backend retourne : { success, message, data: AuthResponse }
 * AuthResponse = { token, refreshToken, memberId, username, role, cooperativeId, languePreferee, mustChangePassword }
 */
export interface AuthResponseData {
  token: string;
  refreshToken: string;
  memberId: string;
  username: string;
  role: UserRole;
  cooperativeId: string;
  languePreferee?: string;
  mustChangePassword: boolean;
}

export interface RefreshResponse {
  token: string;
  refreshToken: string;
}

export type RegisterRequest =
  | {
      typeCompte: "MEMBRE";
      role: "MEMBRE" | "TRESORIER" | "PRESIDENT";
      prenom: string;
      nom: string;
      username: string;
      password: string;
      telephone: string;
      cni: string;
      cooperativeId: string;
      filiere: string;
      langue: string;
    }
  | {
      typeCompte: "GOUVERNEMENT";
      role: "GOUVERNEMENT" | "MINISTERE" | "AUDITEUR_EXT";
      organisation: string;
      poste: string;
      username: string;
      password: string;
      email: string;
      codeAcces: string;
      perimetreAudit: string[];
    };

// ===== Transactions =====

export type TransactionType = "VENTE" | "ACHAT" | "UTILITE" | "COTISATION" | "PRET" | "REMBOURSEMENT";
export type TransactionStatus = "VALIDEE" | "EN_ATTENTE" | "REJETEE" | "EN_COURS";

export interface Transaction {
  txId: ID;
  date: string;
  type: TransactionType;
  description: string;
  categorie?: string;
  montant: number;
  statut: TransactionStatus;
  initiateurId?: ID;
  initiateurNom?: string;
  membreId?: ID;
  membreNom?: string;
  fournisseur?: string;
  acheteur?: string;
  numeroFacture?: string;
  blockNumber?: number;
  hashTx?: string;
  hashDocument?: string;
  voteId?: ID;
}

export interface TransactionStats {
  totalRecettes: number;
  totalDepenses: number;
  soldeNet: number;
  nbTransactions: number;
  efficacite?: number;
}

// ===== Votes =====

export type VoteType = "VOTE_DEPENSE" | "VOTE_ELECTION" | "VOTE_SEUILS" | "VOTE_EXCLUSION" | "VOTE_PRET";
export type VoteStatus = "ACTIVE" | "CLOTUREE" | "APPROUVE" | "REJETE";
export type Decision = "POUR" | "CONTRE" | "ABSTENTION";

export interface Vote {
  voteId: ID;
  type: VoteType;
  titre: string;
  description: string;
  montantPropose?: number;
  categorie?: string;
  initiateurId: ID;
  initiateurNom: string;
  initiateurRole: UserRole;
  dateOuverture: string;
  dateCloture: string;
  statut: VoteStatus;
  resultat?: "APPROUVE" | "REJETE";
  voteHash?: string;
}

export interface Bulletin {
  bulletinId: ID;
  votant: { id: ID; prenom: string; nom: string };
  decision: Decision;
  horodatage: string;
  hashTx: string;
}

export interface VoteResult {
  vote: Vote;
  pour: number;
  contre: number;
  abstention: number;
  totalVotants: number;
  totalEligibles: number;
  tauxParticipation: number;
  seuilRequis: number;
  bulletins: Bulletin[];
}

// ===== Prêts =====

export type LoanStatus = "EN_COURS" | "SOLDE" | "EN_DEFAUT" | "EN_ATTENTE";

export interface Pret {
  loanId: ID;
  membreId: ID;
  membreNom: string;
  montant: number;
  montantRembourse: number;
  taux?: number;
  duree: number;
  dateAccord: string;
  dateEcheance: string;
  statut: LoanStatus;
  hashTx?: string;
}

// ===== Membres =====

export type MembreStatus = "ACTIF" | "SUSPENDU" | "EXCLU";

export interface Membre {
  id: ID;
  username: string;
  prenom: string;
  nom: string;
  telephone: string;
  email?: string;
  cni?: string;
  role: UserRole;
  filiere?: string;
  surface?: number;
  langue?: string;
  statut: MembreStatus;
  totalCotisations: number;
  nbVotes: number;
  pretsEnCours: number;
  dateAdhesion: string;
  cooperativeId?: ID;
}

// ===== Dashboard =====

export interface DashboardStats {
  soldeTotal: number;
  membresActifs: number;
  transactionsMois: number;
  votesActifs: number;
  evolutionSolde: number;
  evolutionMembres: number;
  totalTransactionsMois: number;
}

export interface SoldeEvolution {
  mois: string;
  solde: number;
  recettes?: number;
  depenses?: number;
}

export interface RepartitionFonds {
  contributions: number;
  ventes: number;
  depenses: number;
  reserve: number;
}

export interface Alerte {
  id: ID;
  niveau: "CRITIQUE" | "AVERTISSEMENT" | "INFO";
  type: string;
  message: string;
  horodatage: string;
  lue: boolean;
  cooperativeId?: ID;
  cooperativeNom?: string;
}

// ===== Rapports =====

export interface Rapport {
  annee: number;
  mois: number;
  totalRecettes: number;
  totalDepenses: number;
  soldeNet: number;
  nbTransactions: number;
  hashPdf?: string;
  genereLe?: string;
}

// ===== Pagination =====

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}
