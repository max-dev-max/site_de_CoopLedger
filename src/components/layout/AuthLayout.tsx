import type { ReactNode } from "react";
import { Icon } from "@/components/ui";

interface Props {
  children: ReactNode;
  leftRatio?: "1/2" | "2/5";
  stepper?: ReactNode;
}

export function AuthLayout({ children, leftRatio = "1/2", stepper }: Props) {
  const leftWidth = leftRatio === "2/5" ? "lg:w-2/5" : "lg:w-1/2";
  const rightWidth = leftRatio === "2/5" ? "lg:w-3/5" : "lg:w-1/2";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white">
      {/* Colonne gauche : branding */}
      <aside
        className={`w-full ${leftWidth} bg-gradient-to-b from-primary to-primary-light text-white flex flex-col justify-between p-10 lg:p-16 min-h-[40vh] lg:min-h-screen`}
      >
        <div className="flex items-center gap-3">
          <Icon name="eco" size={36} className="text-white" filled />
          <span className="text-2xl font-bold tracking-tight">CoopLedger</span>
        </div>

        <div className="my-10 lg:my-0">
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight">
            La transparence au service<br />de vos coopératives
          </h1>
          <p className="mt-4 text-white/80 text-lg max-w-md">
            Chaque franc, chaque décision, visible par tous.
          </p>

          <ul className="mt-10 space-y-4 max-w-md">
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Icon name="verified_user" size={20} />
              </span>
              Données vérifiées sur la blockchain
            </li>
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Icon name="groups" size={20} />
              </span>
              Gouvernance transparente pour tous
            </li>
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Icon name="lock" size={20} />
              </span>
              Sécurité certifiée Hyperledger Fabric
            </li>
          </ul>

          {stepper && <div className="mt-12">{stepper}</div>}
        </div>

        <p className="text-white/50 text-xs">MIABE Hackathon 2026 — Togo</p>
      </aside>

      {/* Colonne droite : formulaire */}
      <main className={`w-full ${rightWidth} flex items-center justify-center p-6 lg:p-16 overflow-y-auto`}>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
