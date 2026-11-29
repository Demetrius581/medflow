import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, MailCheck, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

type AuthMode = "login" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const raw = search["redirect"];
    if (typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//")) {
      return { redirect: raw };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Acesso ao Sistema — MedFlow" },
      {
        name: "description",
        content: "Entre na sua conta MedFlow, crie um novo acesso ou recupere sua senha.",
      },
      { property: "og:title", content: "Acesso ao Sistema — MedFlow" },
      {
        property: "og:description",
        content: "Entre na sua conta MedFlow, crie um novo acesso ou recupere sua senha.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTarget } = Route.useSearch();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) {
        void navigate({ to: (redirectTarget as "/dashboard") || "/dashboard", replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [navigate, redirectTarget]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Informe seu endereço de e-mail.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMessage(
            error.message.includes("Invalid login credentials")
              ? "E-mail ou senha inválidos. Verifique suas credenciais."
              : error.message.includes("Email not confirmed")
                ? "Confirme seu e-mail pelo link enviado antes de entrar."
                : error.message,
          );
          return;
        }
        toast.success("Login realizado com sucesso.");
        await navigate({ to: (redirectTarget as "/dashboard") || "/dashboard", replace: true });
        return;
      }

      if (mode === "signup") {
        if (password.length < 6) {
          setErrorMessage("A senha deve ter no mínimo 6 caracteres.");
          return;
        }
        if (password !== confirmPassword) {
          setErrorMessage("As senhas informadas não conferem.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        if (data.session) {
          toast.success("Conta criada e autenticada.");
          await navigate({ to: "/dashboard", replace: true });
        } else {
          setInfoMessage(
            "Conta criada! Verifique sua caixa de entrada (e spam) para confirmar seu e-mail antes de fazer login.",
          );
          toast.success("E-mail de confirmação enviado.");
        }
        return;
      }

      // mode === "forgot"
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setInfoMessage(
        "Se o e-mail estiver cadastrado, enviamos um link seguro para redefinição de senha.",
      );
      toast.success("Instruções de recuperação enviadas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-foreground">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Stethoscope className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">MedFlow</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">
              {mode === "login"
                ? "Entrar no MedFlow"
                : mode === "signup"
                  ? "Criar conta clínica"
                  : "Recuperar senha"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Acesse o painel de pacientes, agenda de consultas e convênios."
                : mode === "signup"
                  ? "Cadastre seu e-mail profissional para gerenciar a clínica."
                  : "Informe seu e-mail para receber o link de redefinição de senha."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {infoMessage ? (
              <div className="mb-4 flex items-start gap-3 rounded-lg border border-status-ok/30 bg-status-ok-bg p-3.5 text-sm text-status-ok">
                <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <p>{infoMessage}</p>
              </div>
            ) : null}

            {errorMessage ? (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-destructive/30 bg-status-danger-bg p-3 text-sm text-status-danger"
              >
                {errorMessage}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email">E-mail</Label>
                <Input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@clinica.com.br"
                  required
                />
              </div>

              {mode !== "forgot" ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auth-password">Senha</Label>
                    {mode === "login" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setErrorMessage(null);
                          setInfoMessage(null);
                        }}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Esqueci minha senha
                      </button>
                    ) : null}
                  </div>
                  <Input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo de 6 caracteres"
                    required
                  />
                </div>
              ) : null}

              {mode === "signup" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="auth-confirm">Confirmar senha</Label>
                  <Input
                    id="auth-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita sua senha"
                    required
                  />
                </div>
              ) : null}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading
                  ? "Processando..."
                  : mode === "login"
                    ? "Entrar no sistema"
                    : mode === "signup"
                      ? "Criar conta"
                      : "Enviar link de recuperação"}
              </Button>
            </form>

            <div className="mt-6 flex flex-col gap-2 border-t pt-4 text-center text-sm">
              {mode === "login" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMessage(null);
                    setInfoMessage(null);
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Ainda não tem conta? <span className="font-medium text-primary">Criar acesso</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage(null);
                    setInfoMessage(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Voltar para o login
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}