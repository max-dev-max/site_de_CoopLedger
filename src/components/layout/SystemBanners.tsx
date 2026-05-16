import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/ui";
import { onWsStatus, type WsStatus } from "@/lib/ws/stompClient";

export function SystemBanners() {
  const [wsStatus, setWsStatus] = useState<WsStatus>("disconnected");
  const [criticalAlert, setCriticalAlert] = useState<string | null>(null);
  const qc = useQueryClient();

  useEffect(() => onWsStatus(setWsStatus), []);

  useEffect(() => {
    // Listen to a custom event for critical alerts dispatched by WS handler
    const listener = (e: Event) => {
      const detail = (e as CustomEvent<{ message: string }>).detail;
      if (detail?.message) setCriticalAlert(detail.message);
    };
    window.addEventListener("coopled:critical-alert", listener);
    return () => window.removeEventListener("coopled:critical-alert", listener);
  }, [qc]);

  return (
    <>
      {criticalAlert && (
        <div className="bg-error text-white px-6 py-2.5 flex items-center gap-3 sticky top-0 z-50">
          <Icon name="warning" size={18} />
          <span className="font-semibold flex-1">ALERTE CRITIQUE — {criticalAlert}</span>
          <button
            type="button"
            onClick={() => setCriticalAlert(null)}
            className="text-white/80 hover:text-white"
            aria-label="Fermer l'alerte"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
      {(wsStatus === "disconnected" || wsStatus === "error") && (
        <div className="bg-error-bg text-error border-l-4 border-error px-6 py-2 flex items-center gap-2 text-body-sm">
          <Icon name="cloud_off" size={16} />
          <span className="font-medium">
            Connexion au serveur perdue. Tentative de reconnexion automatique…
          </span>
        </div>
      )}
    </>
  );
}
