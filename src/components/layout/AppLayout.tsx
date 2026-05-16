import { useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Outlet, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { SystemBanners } from "./SystemBanners";
import { Icon } from "@/components/ui";
import { dashboardApi, voteApi } from "@/lib/api";
import { useAuth } from "@/features/auth/hooks";
import { connectWs, disconnectWs, subscribe } from "@/lib/ws/stompClient";

interface Props {
  variant?: "coop" | "government";
  pageTitle?: string;
  children?: ReactNode;
}

export function AppLayout({ variant = "coop", pageTitle, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const qc = useQueryClient();
  const location = useLocation();

  // Auto-réduit la sidebar sur tablette (1024px) et la cache sur mobile
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth < 1024) setCollapsed(true);
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    handler();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  // Fermer le drawer mobile à chaque navigation
  useEffect(() => setMobileOpen(false), [location.pathname]);

  // Compteurs sidebar
  const alertsQuery = useQuery({
    queryKey: ["alertes"],
    queryFn: dashboardApi.alertes,
    enabled: isAuthenticated && variant === "coop",
    staleTime: 60_000,
    retry: false,
  });
  const votesQuery = useQuery({
    queryKey: ["votes", "ACTIVE"],
    queryFn: () => voteApi.list({ statut: "ACTIVE" }),
    enabled: isAuthenticated && variant === "coop",
    staleTime: 60_000,
    retry: false,
  });

  const alertsCount = alertsQuery.data?.filter((a) => !a.lue).length ?? 0;
  const votesCount = votesQuery.data?.totalElements ?? 0;

  // Connexion WebSocket
  useEffect(() => {
    if (!isAuthenticated) return;
    connectWs();
    return () => disconnectWs();
  }, [isAuthenticated]);

  // Souscription aux topics globaux
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsubscribers: Array<() => void> = [];

    if (variant === "coop" && user?.cooperativeId) {
      unsubscribers.push(
        subscribe(`/topic/coop/${user.cooperativeId}`, () => {
          qc.invalidateQueries({ queryKey: ["dashboard"] });
          qc.invalidateQueries({ queryKey: ["transactions"] });
        }),
      );
    }

    unsubscribers.push(
      subscribe("/topic/alertes", (msg) => {
        let parsed: { niveau?: string; message?: string } = {};
        try { parsed = JSON.parse(msg.body); } catch { /* */ }
        qc.invalidateQueries({ queryKey: ["alertes"] });
        if (parsed.niveau === "CRITIQUE" && parsed.message) {
          window.dispatchEvent(
            new CustomEvent("coopled:critical-alert", { detail: { message: parsed.message } }),
          );
        } else if (parsed.message) {
          toast.warning(parsed.message);
        }
      }),
    );
    unsubscribers.push(
      subscribe("/topic/transactions", () => {
        qc.invalidateQueries({ queryKey: ["transactions"] });
      }),
    );
    unsubscribers.push(
      subscribe("/topic/votes", () => {
        qc.invalidateQueries({ queryKey: ["votes"] });
        qc.invalidateQueries({ queryKey: ["vote"] });
      }),
    );

    return () => unsubscribers.forEach((u) => u());
  }, [isAuthenticated, variant, user?.cooperativeId, qc]);

  return (
    <div className="flex min-h-screen bg-app-bg">
      {/* Sidebar desktop */}
      <div className="hidden md:flex">
        <Sidebar
          variant={variant}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((v) => !v)}
          alertsCount={alertsCount}
          votesCount={votesCount}
        />
      </div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">
            <Sidebar
              variant={variant}
              collapsed={false}
              alertsCount={alertsCount}
              votesCount={votesCount}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <SystemBanners />
        {variant === "government" && (
          <div className="bg-government text-white text-body-sm py-2.5 px-4 sm:px-6 flex items-center gap-3 sticky top-0 z-40">
            <span className="material-symbols-outlined text-base">shield</span>
            <span className="font-medium">MODE AUDIT — Lecture seule.</span>
            <span className="text-white/80 hidden sm:inline">
              Vous êtes en mode consultation. Aucune modification n'est possible.
            </span>
          </div>
        )}
        <div className="flex items-center md:hidden bg-white border-b border-app-border px-2 h-14">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 text-ink-secondary hover:bg-app-headerBg rounded"
            aria-label="Ouvrir le menu"
          >
            <Icon name="menu" size={22} />
          </button>
          <span className="font-bold text-ink ml-2">CoopLedger</span>
        </div>
        <Header pageTitle={pageTitle} alertsCount={alertsCount} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-content mx-auto">{children ?? <Outlet />}</div>
        </main>
      </div>
    </div>
  );
}
