import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Badge,
  Card,
  EmptyState,
  Icon,
  PageHeader,
  Select,
  Skeleton,
} from "@/components/ui";
import { dashboardApi } from "@/lib/api";
import { formatDateTime, formatRelative } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { Alerte } from "@/types";

type Filter = "TOUTES" | "NON_LUES" | "CRITIQUE";

const NIVEAU_STYLES: Record<Alerte["niveau"], { tone: "error" | "warning" | "info"; icon: string }> = {
  CRITIQUE: { tone: "error", icon: "warning" },
  AVERTISSEMENT: { tone: "warning", icon: "report" },
  INFO: { tone: "info", icon: "info" },
};

export function AlertesPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("TOUTES");

  const query = useQuery({ queryKey: ["alertes"], queryFn: dashboardApi.alertes });

  const marquerLue = useMutation({
    mutationFn: (id: string) => dashboardApi.marquerLue(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alertes"] }),
  });

  const alertes = (query.data ?? []).filter((a) => {
    if (filter === "NON_LUES") return !a.lue;
    if (filter === "CRITIQUE") return a.niveau === "CRITIQUE";
    return true;
  });

  return (
    <>
      <PageHeader title="Alertes" subtitle="Notifications et événements importants" />

      <Card className="mb-6">
        <Select
          label="Filtrer"
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          containerClassName="w-56"
        >
          <option value="TOUTES">Toutes</option>
          <option value="NON_LUES">Non lues</option>
          <option value="CRITIQUE">Critiques</option>
        </Select>
      </Card>

      {query.isLoading ? (
        <Card>
          <Skeleton height="120px" />
        </Card>
      ) : alertes.length === 0 ? (
        <Card>
          <EmptyState
            icon="notifications_off"
            title="Aucune alerte"
            message="Vous êtes à jour."
          />
        </Card>
      ) : (
        <ul className="space-y-3">
          {alertes.map((a) => {
            const style = NIVEAU_STYLES[a.niveau];
            return (
              <li key={a.id}>
                <Card
                  className={cn(
                    "flex items-start gap-4 cursor-pointer transition-shadow",
                    !a.lue && "border-l-4 border-l-primary-accent",
                  )}
                  onClick={() => !a.lue && marquerLue.mutate(a.id)}
                >
                  <span
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                      style.tone === "error" && "bg-error-bg text-error",
                      style.tone === "warning" && "bg-warning-bg text-warning",
                      style.tone === "info" && "bg-info-bg text-info",
                    )}
                  >
                    <Icon name={style.icon} size={20} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge tone={style.tone}>{a.niveau}</Badge>
                      <span className="text-xs text-ink-muted">{a.type}</span>
                      {!a.lue && <span className="ml-auto text-xs text-primary font-semibold">Nouveau</span>}
                    </div>
                    <p className="text-body text-ink">{a.message}</p>
                    <p className="text-xs text-ink-muted mt-1">
                      {formatDateTime(a.horodatage)} — {formatRelative(a.horodatage)}
                    </p>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
