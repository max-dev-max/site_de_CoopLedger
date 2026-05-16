/**
 * Rôles utilisateur — alignés avec le backend (User.role) et le SQL (CHECK role IN (...)).
 *
 * Rôles coopérative : MEMBRE, TRESORIER, PRESIDENT, SECRETAIRE, OBSERVATEUR
 * Rôles gouvernement : GOUVERNEMENT, MINISTERE, AUDITEUR_EXT, UNION
 * Rôle système      : ADMIN_SYS
 */
export type UserRole =
  | "MEMBRE"
  | "TRESORIER"
  | "PRESIDENT"
  | "SECRETAIRE"
  | "OBSERVATEUR"
  | "GOUVERNEMENT"
  | "MINISTERE"
  | "AUDITEUR_EXT"
  | "UNION"
  | "ADMIN_SYS";

export const COOPERATIVE_ROLES: UserRole[] = [
  "MEMBRE",
  "TRESORIER",
  "PRESIDENT",
  "SECRETAIRE",
  "OBSERVATEUR",
];

export const GOVERNMENT_ROLES: UserRole[] = [
  "GOUVERNEMENT",
  "MINISTERE",
  "AUDITEUR_EXT",
  "UNION",
];

export const ROLE_LABELS: Record<UserRole, string> = {
  MEMBRE: "Membre",
  TRESORIER: "Trésorier",
  PRESIDENT: "Président",
  SECRETAIRE: "Secrétaire",
  OBSERVATEUR: "Observateur",
  GOUVERNEMENT: "Gouvernement",
  MINISTERE: "Ministère",
  AUDITEUR_EXT: "Auditeur externe",
  UNION: "Union de coopératives",
  ADMIN_SYS: "Administrateur",
};

export function isCooperativeRole(role: UserRole | undefined | null): boolean {
  return !!role && (COOPERATIVE_ROLES.includes(role) || role === "ADMIN_SYS");
}

export function isGovernmentRole(role: UserRole | undefined | null): boolean {
  return !!role && GOVERNMENT_ROLES.includes(role);
}

export function defaultRouteForRole(role: UserRole | undefined | null): string {
  if (!role) return "/login";
  if (isGovernmentRole(role)) return "/gouvernement/dashboard";
  if (role === "ADMIN_SYS") return "/parametres";
  return "/dashboard";
}

/** Peut valider/rejeter une transaction */
export function canValidateTransactions(role: UserRole | undefined | null): boolean {
  return role === "TRESORIER" || role === "PRESIDENT";
}

/** Peut transférer ses droits (président ou trésorier) */
export function canTransferRights(role: UserRole | undefined | null): boolean {
  return role === "PRESIDENT" || role === "TRESORIER";
}
