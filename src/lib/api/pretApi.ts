import { apiClient } from "./client";
import type { ApiResponse, LoanStatus, PageResponse, Pret } from "@/types";

export const pretApi = {
  list: (params: {
    statut?: LoanStatus | "";
    memberId?: string;
    page?: number;
    size?: number;
  } = {}) =>
    apiClient
      .get<ApiResponse<PageResponse<Pret>>>("/prets", { params })
      .then((r) => r.data.data),
  get: (loanId: string) =>
    apiClient.get<ApiResponse<Pret>>(`/prets/${loanId}`).then((r) => r.data.data),
  stats: () =>
    apiClient
      .get<ApiResponse<{ enCours: number; soldes: number; enDefaut: number; total: number }>>(
        "/prets/stats"
      )
      .then((r) => r.data.data),
  rembourser: (loanId: string, montant: number, dateRemboursement: string) =>
    apiClient
      .post<ApiResponse<Pret>>(`/prets/${loanId}/rembourser`, { montant, dateRemboursement })
      .then((r) => r.data.data),
  marquerDefaut: (loanId: string) =>
    apiClient.put<ApiResponse<object>>(`/prets/${loanId}/defaut`).then((r) => r.data.data),
  cloturer: (loanId: string) =>
    apiClient.put<ApiResponse<object>>(`/prets/${loanId}/cloturer`).then((r) => r.data.data),
  restructurer: (loanId: string, payload: { nouveauTaux: number; nouvelleDuree: number; idVoteApprouve: string }) =>
    apiClient
      .put<ApiResponse<Pret>>(`/prets/${loanId}/restructurer`, payload)
      .then((r) => r.data.data),
  penalites: (loanId: string) =>
    apiClient
      .get<ApiResponse<object>>(`/prets/${loanId}/penalites`)
      .then((r) => r.data.data),
  create: (payload: Partial<Pret>) =>
    apiClient.post<ApiResponse<Pret>>("/prets", payload).then((r) => r.data.data),
};
