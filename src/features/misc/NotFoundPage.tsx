import { Link } from "react-router-dom";
import { Button, Icon } from "@/components/ui";

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-6">
      <div className="text-center max-w-md">
        <Icon name="search_off" size={64} className="text-ink-muted mx-auto mb-4" />
        <h1 className="text-h1 text-ink mb-2">Page introuvable</h1>
        <p className="text-body text-ink-secondary mb-6">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <Link to="/dashboard">
          <Button>Retour au tableau de bord</Button>
        </Link>
      </div>
    </div>
  );
}
