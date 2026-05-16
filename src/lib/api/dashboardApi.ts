import { apiClient } from "./client";
import type {
  Alerte,
  ApiResponse,
  DashboardStats,
  RepartitionFonds,
  SoldeEvolution,
  Rapport,
} from "@/types";

export const dashboardApi = {
  stats: () =>
    apiClient.get<ApiResponse<DashboardStats>>("/dashboard/stats").then((r) => r.data.data),
  solde: (months = 6) =>
    apiClient
      .get<ApiResponse<SoldeEvolution[]>>("/dashboard/solde", { params: { months } })
      .then((r) => r.data.data),
  repartition: () =>
    apiClient
      .get<ApiResponse<RepartitionFonds>>("/dashboard/repartition")
      .then((r) => r.data.data),
  alertes: () =>
    apiClient.get<ApiResponse<Alerte[]>>("/dashboard/alertes").then((r) => r.data.data),
  marquerLue: (id: string) => apiClient.put(`/dashboard/alertes/${id}/lue`),
  rapport: (annee: number, mois: number) =>
    apiClient
      .get<ApiResponse<Rapport>>(`/dashboard/rapports/${annee}/${mois}`)
      .then((r) => r.data.data),
  genererRapport: (annee: number, mois: number) =>
    apiClient
      .post<ApiResponse<Rapport>>(`/dashboard/rapports/generer`, null, {
        params: { annee, mois },
      })
      .then((r) => r.data.data),
  listerRapports: () =>
    apiClient
      .get<ApiResponse<Rapport[]>>("/dashboard/rapports/liste")
      .then((r) => r.data.data),
  rapportPdfUrl: (annee: number, mois: number) =>
    `${import.meta.env.VITE_API_URL ?? "/api"}/dashboard/rapports/${annee}/${mois}/pdf`,
  rapportXlsxUrl: (annee: number, mois: number) =>
    `${import.meta.env.VITE_API_URL ?? "/api"}/dashboard/rapports/${annee}/${mois}/xlsx`,
};
