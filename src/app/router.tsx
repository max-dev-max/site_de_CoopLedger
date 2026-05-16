import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { RedirectIfAuthenticated, RequireAuth, RequireRole } from "@/features/auth/guards";
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardCoopPage } from "@/features/dashboard/DashboardCoopPage";
import { TransactionsListPage } from "@/features/transactions/TransactionsListPage";
import { TransactionDetailPage } from "@/features/transactions/TransactionDetailPage";
import { VotesListPage } from "@/features/votes/VotesListPage";
import { VoteDetailPage } from "@/features/votes/VoteDetailPage";
import { PretsPage } from "@/features/prets/PretsPage";
import { MembresListPage } from "@/features/membres/MembresListPage";
import { MembreProfilPage } from "@/features/membres/MembreProfilPage";
import { RapportsPage } from "@/features/rapports/RapportsPage";
import { AlertesPage } from "@/features/alertes/AlertesPage";
import { ParametresPage } from "@/features/parametres/ParametresPage";
import { TransfertDroitsPage } from "@/features/transfert-droits/TransfertDroitsPage";
import { DashboardGouvPage } from "@/features/dashboard/DashboardGouvPage";
import { CooperativesListAuditPage } from "@/features/gouvernement/CooperativesListAuditPage";
import { CooperativeAuditDetailPage } from "@/features/gouvernement/CooperativeAuditDetailPage";
import { RapportsAuditPage } from "@/features/gouvernement/RapportsAuditPage";
import { NotFoundPage } from "@/features/misc/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <RedirectIfAuthenticated>
        <LoginPage />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: "/register",
    element: (
      <RedirectIfAuthenticated>
        <RegisterPage />
      </RedirectIfAuthenticated>
    ),
  },
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  // Espace coopérative
  {
    path: "/",
    element: (
      <RequireAuth>
        <RequireRole roles={["MEMBRE", "TRESORIER", "PRESIDENT", "SECRETAIRE", "OBSERVATEUR", "ADMIN_SYS"]}>
          <AppLayout variant="coop" />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      { path: "dashboard", element: <DashboardCoopPage /> },
      { path: "transactions", element: <TransactionsListPage /> },
      { path: "transactions/:txId", element: <TransactionDetailPage /> },
      { path: "votes", element: <VotesListPage /> },
      { path: "votes/:voteId", element: <VoteDetailPage /> },
      { path: "prets", element: <PretsPage /> },
      { path: "membres", element: <MembresListPage /> },
      { path: "membres/:id", element: <MembreProfilPage /> },
      { path: "rapports", element: <RapportsPage /> },
      { path: "alertes", element: <AlertesPage /> },
      { path: "parametres", element: <ParametresPage /> },
      { path: "parametres/:tab", element: <ParametresPage /> },
      {
        path: "transfert-droits",
        element: (
          <RequireRole roles={["PRESIDENT", "TRESORIER"]}>
            <TransfertDroitsPage />
          </RequireRole>
        ),
      },
    ],
  },
  // Espace gouvernement
  {
    path: "/gouvernement",
    element: (
      <RequireAuth>
        <RequireRole roles={["GOUVERNEMENT", "MINISTERE", "AUDITEUR_EXT", "UNION"]}>
          <AppLayout variant="government" />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/gouvernement/dashboard" replace /> },
      { path: "dashboard", element: <DashboardGouvPage /> },
      { path: "cooperatives", element: <CooperativesListAuditPage /> },
      { path: "cooperatives/:coopId", element: <CooperativeAuditDetailPage /> },
      { path: "transactions", element: <CooperativesListAuditPage /> },
      { path: "votes", element: <CooperativesListAuditPage /> },
      { path: "prets", element: <CooperativesListAuditPage /> },
      { path: "membres", element: <CooperativesListAuditPage /> },
      { path: "rapports", element: <RapportsAuditPage /> },
      { path: "exports", element: <RapportsAuditPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
