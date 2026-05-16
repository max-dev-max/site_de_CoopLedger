import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Icon } from "@/components/ui";
import { useAuth } from "@/features/auth/hooks";
import { ROLE_LABELS } from "@/lib/roles";

interface Props {
  pageTitle?: string;
  alertsCount?: number;
}

export function Header({ pageTitle, alertsCount = 0 }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="h-header bg-white border-b border-app-border flex items-center px-6 gap-4 sticky top-0 z-30">
      <h2 className="text-h2 text-ink truncate flex-1">{pageTitle ?? "CoopLedger"}</h2>

      {/* Search */}
      <div className="hidden md:flex items-center bg-app-headerBg rounded-btn h-9 w-72 px-3 gap-2">
        <Icon name="search" size={18} className="text-ink-muted" />
        <input
          type="text"
          placeholder="Rechercher…"
          className="bg-transparent text-body-sm outline-none flex-1 placeholder:text-ink-muted"
        />
      </div>

      {/* Notifs */}
      <button
        type="button"
        onClick={() => navigate("/alertes")}
        className="relative p-2 rounded-full hover:bg-app-headerBg text-ink-secondary"
        aria-label="Notifications"
      >
        <Icon name="notifications" size={20} />
        {alertsCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-error text-white text-[10px] font-bold flex items-center justify-center">
            {alertsCount > 9 ? "9+" : alertsCount}
          </span>
        )}
      </button>

      <div className="h-8 w-px bg-app-border" />

      {/* User dropdown */}
      {user && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 hover:bg-app-headerBg rounded-btn px-2 py-1 transition-colors"
          >
            <Avatar name={`${user.prenom} ${user.nom}`} size={32} />
            <div className="text-left hidden sm:block">
              <div className="text-body-sm font-semibold text-ink leading-tight">
                {user.prenom} {user.nom}
              </div>
              <div className="text-xs text-ink-muted leading-tight">{ROLE_LABELS[user.role]}</div>
            </div>
            <Icon name="expand_more" size={18} className="text-ink-muted" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-2 bg-white border border-app-border rounded-card shadow-card-hover w-56 py-2 z-40">
                <MenuButton icon="person" onClick={() => navigate("/parametres")}>
                  Mon profil
                </MenuButton>
                <MenuButton icon="settings" onClick={() => navigate("/parametres")}>
                  Paramètres
                </MenuButton>
                <div className="border-t border-app-border my-1" />
                <MenuButton icon="logout" onClick={handleLogout} danger>
                  Se déconnecter
                </MenuButton>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}

function MenuButton({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: string;
  children: React.ReactNode;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-2 flex items-center gap-2 hover:bg-app-headerBg text-body-sm ${danger ? "text-error" : "text-ink"}`}
    >
      <Icon name={icon} size={18} />
      {children}
    </button>
  );
}
