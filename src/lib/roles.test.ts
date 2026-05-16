import { describe, expect, it } from "vitest";
import {
  canTransferRights,
  canValidateTransactions,
  defaultRouteForRole,
  isCooperativeRole,
  isGovernmentRole,
} from "./roles";

describe("roles", () => {
  it("identifie les rôles coopérative", () => {
    expect(isCooperativeRole("MEMBRE")).toBe(true);
    expect(isCooperativeRole("PRESIDENT")).toBe(true);
    expect(isCooperativeRole("GOUVERNEMENT")).toBe(false);
    expect(isCooperativeRole(null)).toBe(false);
  });

  it("identifie les rôles gouvernement", () => {
    expect(isGovernmentRole("GOUVERNEMENT")).toBe(true);
    expect(isGovernmentRole("MINISTERE")).toBe(true);
    expect(isGovernmentRole("AUDITEUR_EXT")).toBe(true);
    expect(isGovernmentRole("MEMBRE")).toBe(false);
  });

  it("dispatche vers la bonne route par défaut", () => {
    expect(defaultRouteForRole("MEMBRE")).toBe("/dashboard");
    expect(defaultRouteForRole("PRESIDENT")).toBe("/dashboard");
    expect(defaultRouteForRole("GOUVERNEMENT")).toBe("/gouvernement/dashboard");
    expect(defaultRouteForRole("AUDITEUR_EXT")).toBe("/gouvernement/dashboard");
    expect(defaultRouteForRole("ADMIN_SYS")).toBe("/parametres");
    expect(defaultRouteForRole(null)).toBe("/login");
  });

  it("contrôle les permissions critiques", () => {
    expect(canValidateTransactions("TRESORIER")).toBe(true);
    expect(canValidateTransactions("PRESIDENT")).toBe(true);
    expect(canValidateTransactions("MEMBRE")).toBe(false);

    expect(canTransferRights("PRESIDENT")).toBe(true);
    expect(canTransferRights("TRESORIER")).toBe(true);
    expect(canTransferRights("MEMBRE")).toBe(false);
  });
});
