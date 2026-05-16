import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button, Icon, Input } from "@/components/ui";
import { useAuthStore } from "@/store/authStore";
import { extractErrorMessage } from "@/lib/api";
import { defaultRouteForRole } from "@/lib/roles";

const schema = z.object({
  username: z.string().min(1, "Identifiant requis"),
  password: z.string().min(1, "Mot de passe requis"),
});
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const user = await login(values.username, values.password);
      toast.success(`Bienvenue ${user.prenom}`);
      const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(fromState ?? defaultRouteForRole(user.role), { replace: true });
    } catch (e) {
      setServerError(extractErrorMessage(e));
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-3xl font-bold text-ink">Bienvenue</h2>
      <p className="mt-2 text-ink-secondary">Connectez-vous à votre espace</p>

      {serverError && (
        <div className="mt-6 flex items-start gap-2 rounded-btn bg-error-bg border-l-4 border-error px-4 py-3 text-body-sm text-error">
          <Icon name="error" size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Identifiant"
          placeholder="Votre identifiant de connexion"
          leftIcon="person"
          autoComplete="username"
          error={errors.username?.message}
          {...register("username")}
        />
        <Input
          label="Mot de passe"
          placeholder="Votre mot de passe"
          type={showPassword ? "text" : "password"}
          leftIcon="lock"
          autoComplete="current-password"
          error={errors.password?.message}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="text-ink-muted hover:text-ink p-1"
              aria-label={showPassword ? "Masquer" : "Afficher"}
            >
              <Icon name={showPassword ? "visibility_off" : "visibility"} size={18} />
            </button>
          }
          {...register("password")}
        />

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-body-sm text-secondary hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={isSubmitting}
          rightIcon={<Icon name="login" size={18} />}
        >
          Se connecter
        </Button>
      </form>

      <div className="my-8 flex items-center gap-3">
        <div className="flex-1 h-px bg-app-border" />
        <span className="text-body-sm text-ink-muted">ou</span>
        <div className="flex-1 h-px bg-app-border" />
      </div>

      <p className="text-center text-body-sm">
        Vous n'avez pas de compte ?{" "}
        <Link to="/register" className="text-primary font-semibold hover:underline">
          S'inscrire
        </Link>
      </p>

      <p className="mt-12 text-center text-xs text-ink-muted">
        © 2026 CoopLedger — Tous droits réservés
      </p>
    </AuthLayout>
  );
}
