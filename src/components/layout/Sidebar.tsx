import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks";
import { Avatar, Icon } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/roles";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  icon: string;
  label: string;
  badge?: number;
  end?: boolean;
}

interface Props {
  variant: "coop" | "government";
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  alertsCount?: number;
  votesCount?: number;
}

export function Sidebar({
  variant,
  collapsed = false,
  onToggleCollapsed,
  alertsCount = 0,
  votesCount = 0,
}: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isGov = variant === "government";

  const mainItems: NavItem[] = isGov
    ? [
        { to: "/gouvernement/dashboard", icon: "home", label: "Vue d'ensemble", end: true },
        { to: "/gouvernement/cooperatives", icon: "store", label: "Coopératives" },
        { to: "/gouvernement/transactions", icon: "account_balance_wallet", label: "Transactions" },
        { to: "/gouvernement/votes", icon: "how_to_vote", label: "Votes" },
        { to: "/gouvernement/prets", icon: "credit_card", label: "Prêts" },
        { to: "/gouvernement/membres", icon: "groups", label: "Membres" },
        { to: "/gouvernement/rapports", icon: "description", label: "Rapports d'audit" },
        { to: "/gouvernement/exports", icon: "download", label: "Exports" },
      ]
    : [
        { to: "/dashboard", icon: "home", label: "Tableau de bord", end: true },
        { to: "/transactions", icon: "account_balance_wallet", label: "Transactions" },
        {
          to: "/votes",
          icon: "how_to_vote",
          label: "Votes",
          badge: votesCount > 0 ? votesCount : undefined,
        },
        { to: "/prets", icon: "credit_card", label: "Prêts" },
        { to: "/membres", icon: "groups", label: "Membres" },
        { to: "/rapports", icon: "description", label: "Rapports" },
        {
          to: "/alertes",
          icon: "notifications",
          label: "Alertes",
          badge: alertsCount > 0 ? alertsCount : undefined,
        },
      ];

  const adminItems: NavItem[] = isGov
    ? [{ to: "/parametres", icon: "settings", label: "Mon compte" }]
    : user && ["TRESORIER", "PRESIDENT", "ADMIN_SYS"].includes(user.role)
      ? [
          { to: "/parametres", icon: "settings", label: "Paramètres" },
          { to: "/parametres/gouvernance", icon: "shield", label: "Gouvernance" },
        ]
      : [{ to: "/parametres", icon: "settings", label: "Paramètres" }];

  const bgClass = isGov ? "bg-government" : "bg-primary";
  const activeBgClass = isGov ? "bg-government-light" : "bg-primary-light";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-screen sticky top-0 text-white transition-all duration-200 shrink-0 thin-scroll overflow-y-auto",
        bgClass,
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
      )}
    >
      {/* Logo */}
      <div className={cn("px-5 py-6 border-b border-white/20 flex items-center gap-3", collapsed && "justify-center px-2")}>
        <Icon name="eco" size={28} className="text-white shrink-0" filled />
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">CoopLedger</span>
            {isGov && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-white text-government uppercase">
                Audit
              </span>
            )}
          </div>
        )}
      </div>

      {/* Coop selector */}
      {!collapsed && user?.cooperativeNom && !isGov && (
        <div className="mx-3 mt-4 mb-2 px-3 py-2.5 rounded-btn bg-white/10 flex items-center gap-2">
          <Icon name="apartment" size={18} />
          <span className="text-body-sm font-semibold truncate flex-1">{user.cooperativeNom}</span>
        </div>
      )}
      {!collapsed && isGov && user?.organisation && (
        <div className="mx-3 mt-4 mb-2 px-3 py-2.5 rounded-btn bg-white/10">
          <div className="text-body-sm font-semibold truncate">{user.organisation}</div>
          <div className="text-xs text-white/70">{ROLE_LABELS[user.role]}</div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {!collapsed && (
          <div className="px-3 mt-3 mb-2 text-[11px] uppercase tracking-wider text-white/50 font-semibold">
            Menu principal
          </div>
        )}
        {mainItems.map((item) => (
          <SidebarLink key={item.to} item={item} activeBgClass={activeBgClass} collapsed={collapsed} />
        ))}
        {adminItems.length > 0 && (
          <>
            <div className="my-3 border-t border-white/20 mx-2" />
            {!collapsed && (
              <div className="px-3 mb-2 text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                Administration
              </div>
            )}
            {adminItems.map((item) => (
              <SidebarLink
                key={item.to}
                item={item}
                activeBgClass={activeBgClass}
                collapsed={collapsed}
              />
            ))}
          </>
        )}
      </nav>

      {/* Footer user */}
      <div className="px-3 py-4 border-t border-white/20 flex items-center gap-3">
        {user && (
          <>
            <Avatar
              name={`${user.prenom} ${user.nom}`}
              size={36}
              tone="neutral"
              className="bg-white text-primary shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-body-sm font-semibold truncate">
                  {user.prenom} {user.nom}
                </div>
                <div className="text-xs text-white/70">{ROLE_LABELS[user.role]}</div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="text-white/60 hover:text-error transition-colors p-1"
              title="Déconnexion"
              aria-label="Se déconnecter"
            >
              <Icon name="logout" size={20} />
            </button>
          </>
        )}
      </div>

      {/* Collapse toggle */}
      {onToggleCollapsed && (
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="border-t border-white/20 py-2 text-white/70 hover:text-white text-center"
          aria-label={collapsed ? "Étendre la barre latérale" : "Réduire la barre latérale"}
        >
          <Icon name={collapsed ? "chevron_right" : "chevron_left"} size={18} />
        </button>
      )}
    </aside>
  );
}

function SidebarLink({
  item,
  activeBgClass,
  collapsed,
}: {
  item: NavItem;
  activeBgClass: string;
  collapsed: boolean;
}) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          "relative flex items-center gap-3 px-3 py-2.5 rounded-btn text-white/75 hover:bg-white/10 hover:text-white transition-colors",
          collapsed && "justify-center px-2",
          isActive && `text-white ${activeBgClass} leaf-active`,
        )
      }
    >
      <Icon name={item.icon} size={20} />
      {!collapsed && (
        <>
          <span className="flex-1 text-body-sm font-medium">{item.label}</span>
          {item.badge != null && (
            <span
              className={cn(
                "min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center",
                item.label === "Alertes"
                  ? "bg-error text-white"
                  : "bg-secondary text-white",
              )}
            >
              {item.badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
