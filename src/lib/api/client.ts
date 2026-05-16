import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Stockage des tokens en mémoire + localStorage (refresh)
let accessToken: string | null = null;
const REFRESH_KEY = "coopled.refresh";

export function getAccessToken(): string | null {
  return accessToken;
}

export function setTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  if (refresh === null) {
    localStorage.removeItem(REFRESH_KEY);
  } else if (refresh) {
    localStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function clearTokens() {
  accessToken = null;
  localStorage.removeItem(REFRESH_KEY);
}

// ===== Intercepteur requête : injection JWT =====
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ===== Intercepteur réponse : refresh automatique sur 401 =====
let refreshPromise: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
  const refresh = getRefreshToken();
  if (!refresh) {
    throw new Error("No refresh token");
  }
  const response = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken: refresh });
  // Backend retourne ApiResponse<AuthResponse> → response.data = { success, data: { token, refreshToken, ... } }
  const authData = response.data.data ?? response.data;
  const newAccess: string = authData.token ?? authData.accessToken;
  const newRefresh: string = authData.refreshToken ?? refresh;
  setTokens(newAccess, newRefresh);
  return newAccess;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const status = error.response?.status;
    const isAuthEndpoint = original?.url?.includes("/auth/login") || original?.url?.includes("/auth/refresh");

    if (status === 401 && original && !original._retried && !isAuthEndpoint && getRefreshToken()) {
      original._retried = true;
      try {
        refreshPromise = refreshPromise ?? performRefresh();
        const newAccess = await refreshPromise;
        refreshPromise = null;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(original);
      } catch (e) {
        refreshPromise = null;
        clearTokens();
        // Notifier le store auth d'un logout via un évènement custom
        window.dispatchEvent(new CustomEvent("coopled:unauthorized"));
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  },
);

export type ApiError = AxiosError<{ message?: string; error?: string }>;

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    return data?.message ?? data?.error ?? error.message ?? "Erreur réseau";
  }
  if (error instanceof Error) return error.message;
  return "Erreur inconnue";
}
