import { describe, expect, it } from "vitest";
import { formatFCFA, formatFCFACompact, formatHash, initials } from "./formatters";

describe("formatters", () => {
  describe("formatFCFA", () => {
    it("formate un nombre avec espaces et suffixe FCFA", () => {
      expect(formatFCFA(4250000)).toMatch(/4\s250\s000\s+FCFA/);
    });
    it("retourne — pour null/undefined", () => {
      expect(formatFCFA(null)).toBe("—");
      expect(formatFCFA(undefined)).toBe("—");
      expect(formatFCFA("")).toBe("—");
    });
    it("supporte les strings numériques", () => {
      expect(formatFCFA("12000")).toMatch(/12\s000/);
    });
    it("peut omettre le suffixe", () => {
      expect(formatFCFA(12000, false)).not.toMatch(/FCFA/);
    });
  });

  describe("formatFCFACompact", () => {
    it("formate les millions", () => {
      expect(formatFCFACompact(4_250_000)).toBe("4,3M");
    });
    it("formate les milliers", () => {
      expect(formatFCFACompact(12_500)).toBe("13K");
    });
    it("retourne le nombre brut pour petites valeurs", () => {
      expect(formatFCFACompact(500)).toBe("500");
    });
  });

  describe("formatHash", () => {
    it("tronque un hash long avec ellipsis", () => {
      const hash = "0x7a8b9c1d2e3f4a5b6c7d8e9f0a1b2c8d";
      expect(formatHash(hash)).toMatch(/^0x7a8b…2c8d$/);
    });
    it("retourne le hash entier s'il est trop court", () => {
      expect(formatHash("0xabcd")).toBe("0xabcd");
    });
    it("retourne — pour null", () => {
      expect(formatHash(null)).toBe("—");
    });
  });

  describe("initials", () => {
    it("extrait les initiales", () => {
      expect(initials("Jean Dupont")).toBe("JD");
      expect(initials("Marie")).toBe("M");
    });
    it("retourne ? pour vide", () => {
      expect(initials("")).toBe("?");
      expect(initials(null)).toBe("?");
    });
  });
});
