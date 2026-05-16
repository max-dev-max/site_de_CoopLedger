import { apiClient } from "./client";
import type {
  ApiResponse,
  Bulletin,
  Decision,
  PageResponse,
  Vote,
  VoteResult,
  VoteStatus,
} from "@/types";

export const voteApi = {
  list: (params: { statut?: VoteStatus | ""; page?: number; size?: number } = {}) =>
    apiClient
      .get<ApiResponse<PageResponse<Vote>>>("/votes", { params })
      .then((r) => r.data.data),
  get: (voteId: string) =>
    apiClient.get<ApiResponse<Vote>>(`/votes/${voteId}`).then((r) => r.data.data),
  resultat: (voteId: string) =>
    apiClient
      .get<ApiResponse<VoteResult>>(`/votes/${voteId}/resultat`)
      .then((r) => r.data.data),
  participation: (voteId: string) =>
    apiClient
      .get<ApiResponse<object>>(`/votes/${voteId}/participation`)
      .then((r) => r.data.data),
  voter: (voteId: string, choix: Decision, bulletinId: string) =>
    apiClient
      .post<ApiResponse<Bulletin>>(`/votes/${voteId}/voter`, { choix, bulletinId })
      .then((r) => r.data.data),
  cloturer: (voteId: string) =>
    apiClient.put<ApiResponse<object>>(`/votes/${voteId}/cloturer`).then((r) => r.data.data),
  monVote: (voteId: string) =>
    apiClient
      .get<ApiResponse<string>>(`/votes/${voteId}/mon-vote`)
      .then((r) => r.data.data),
  verifierBulletin: (voteId: string, bulletinId: string) =>
    apiClient
      .get<ApiResponse<Bulletin>>(`/votes/${voteId}/verifier/${bulletinId}`)
      .then((r) => r.data.data),
  create: (payload: Partial<Vote>) =>
    apiClient.post<ApiResponse<Vote>>("/votes", payload).then((r) => r.data.data),
};
