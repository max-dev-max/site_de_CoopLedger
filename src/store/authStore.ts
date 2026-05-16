import { create } from "zustand";
import type { User } from "@/types";
import { authApi, clearTokens, getRefreshToken, setTokens } from "@/lib/api";

interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",

  async login(username, password) {
    set({ status: "loading" });
    const data = await authApi.login({ username, password });
    // Le backend retourne { token, refreshToken, memberId, username, role, cooperativeId, ... }
    setTokens(data.token, data.refreshToken);
    const user: User = {
      memberId: data.memberId,
      username: data.username,
      role: data.role,
      cooperativeId: data.cooperativeId,
      languePreferee: data.languePreferee,
      mustChangePassword: data.mustChangePassword,
    };
    set({ user, status: "authenticated" });
    return user;
  },

  async logout() {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    clearTokens();
    set({ user: null, status: "unauthenticated" });
  },

  async bootstrap() {
    // Au démarrage : si on a un refresh token, on tente un /auth/me
    const refresh = getRefreshToken();
    if (!refresh) {
      set({ status: "unauthenticated" });
      return;
    }
    set({ status: "loading" });
    try {
      // L'intercepteur axios va automatiquement faire un refresh sur 401
      const user = await authApi.me();
      set({ user, status: "authenticated" });
    } catch {
      clearTokens();
      set({ user: null, status: "unauthenticated" });
    }
  },

  setUser(user) {
    set({ user, status: user ? "authenticated" : "unauthenticated" });
  },
}));

// Écouter l'évènement émis par l'intercepteur axios quand le refresh échoue
if (typeof window !== "undefined") {
  window.addEventListener("coopled:unauthorized", () => {
    useAuthStore.setState({ user: null, status: "unauthenticated" });
  });
}
