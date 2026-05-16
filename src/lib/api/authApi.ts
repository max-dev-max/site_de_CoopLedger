import { apiClient } from "./client";
import type { ApiResponse, AuthResponseData, RegisterRequest, User } from "@/types";

export const authApi = {
  login: (payload: { username: string; password: string }) =>
    apiClient
      .post<ApiResponse<AuthResponseData>>("/auth/login", payload)
      .then((r) => r.data.data),

  register: (payload: RegisterRequest) =>
    apiClient
      .post<ApiResponse<AuthResponseData>>("/auth/register", payload)
      .then((r) => r.data.data),

  me: () =>
    apiClient
      .get<ApiResponse<User>>("/auth/me")
      .then((r) => r.data.data),

  changePassword: (oldPassword: string, newPassword: string) =>
    apiClient.put("/auth/password", { oldPassword, newPassword }),

  forgotPassword: (username: string) =>
    apiClient.post("/auth/forgot-password", { username }),

  logout: () => apiClient.post("/auth/logout").catch(() => undefined),
};
