import { apiClient } from "./client";
import type { ApiResponse, Membre, MembreStatus, PageResponse } from "@/types";
import type { UserRole } from "@/lib/roles";

export interface MembreFilters {
  page?: number;
  size?: number;
  search?: string;
  role?: UserRole | "";
  filiere?: string;
  statut?: MembreStatus | "";
  actif?: boolean;
}

export const membreApi = {
  moi: () =>
    apiClient.get<ApiResponse<Membre>>("/membres/moi").then((r) => r.data.data),
  list: (filters: MembreFilters = {}) =>
    apiClient
      .get<ApiResponse<PageResponse<Membre>>>("/membres", { params: filters })
      .then((r) => r.data.data),
  get: (id: string) =>
    apiClient.get<ApiResponse<Membre>>(`/membres/${id}`).then((r) => r.data.data),
  eligibleVote: (id: string) =>
    apiClient
      .get<ApiResponse<string>>(`/membres/${id}/eligible-vote`)
      .then((r) => r.data.data),
  suspendre: (id: string, idVoteApprouve: string) =>
    apiClient.put(`/membres/${id}/suspendre`, null, { params: { idVoteApprouve } }),
  exclure: (id: string, idVoteApprouve: string) =>
    apiClient.put(`/membres/${id}/exclure`, null, { params: { idVoteApprouve } }),
  changerRole: (id: string, nouveauRole: UserRole) =>
    apiClient.put(`/membres/${id}/role`, null, { params: { nouveauRole } }),
};
