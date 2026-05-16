import { apiClient } from "./client";
import type {
  ApiResponse,
  PageResponse,
  Transaction,
  TransactionStats,
  TransactionStatus,
  TransactionType,
} from "@/types";

export interface TransactionFilters {
  page?: number;
  size?: number;
  search?: string;
  type?: TransactionType | "";
  statut?: TransactionStatus | "";
  categorie?: string;
  from?: string;
  to?: string;
}

export const transactionApi = {
  list: (filters: TransactionFilters = {}) =>
    apiClient
      .get<ApiResponse<PageResponse<Transaction>>>("/transactions", { params: filters })
      .then((r) => r.data.data),
  get: (txId: string) =>
    apiClient.get<ApiResponse<Transaction>>(`/transactions/${txId}`).then((r) => r.data.data),
  stats: () =>
    apiClient.get<ApiResponse<TransactionStats>>("/transactions/stats").then((r) => r.data.data),
  create: (payload: Partial<Transaction>) =>
    apiClient
      .post<ApiResponse<Transaction>>("/transactions", payload)
      .then((r) => r.data.data),
  valider: (txId: string) =>
    apiClient
      .put<ApiResponse<Transaction>>(`/transactions/${txId}/valider`)
      .then((r) => r.data.data),
  rejeter: (txId: string, motif: string) =>
    apiClient
      .put<ApiResponse<Transaction>>(`/transactions/${txId}/rejeter`, { motif })
      .then((r) => r.data.data),
  annuler: (txId: string, motif: string, idVoteAnnulation?: string) =>
    apiClient
      .put<ApiResponse<Transaction>>(`/transactions/${txId}/annuler`, { motif, idVoteAnnulation })
      .then((r) => r.data.data),
};
