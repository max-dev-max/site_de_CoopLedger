import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import type { UserRole } from "@/lib/roles";
import { defaultRouteForRole } from "@/lib/roles";

export function RequireAuth({ children }: { children?: React.ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === "loading" || status === "idle") {
    return <FullPageLoader />;
  }
  if (status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <>{children ?? <Outlet />}</>;
}

export function RequireRole({
  roles,
  children,
}: {
  roles: UserRole[];
  children?: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to={defaultRouteForRole(user.role)} replace />;
  }
  return <>{children ?? <Outlet />}</>;
}

export function RedirectIfAuthenticated({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  if (status === "loading") return <FullPageLoader />;
  if (user) {
    return <Navigate to={defaultRouteForRole(user.role)} replace />;
  }
  return <>{children}</>;
}

function FullPageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-app-bg">
      <div className="flex flex-col items-center gap-3 text-ink-secondary">
        <div className="w-8 h-8 border-4 border-primary-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-body-sm">Chargement…</p>
      </div>
    </div>
  );
}
