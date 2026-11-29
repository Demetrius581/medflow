import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Presentation,
  ShieldPlus,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import clinicHeroImg from "@/assets/clinic-hero.jpg";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MedFlow — Gestão Integrada de Clínicas Médicas" },
      {
        name: "description",
        content:
          "Sistema web para gestão de clínicas médicas: cadastro de pacientes, agenda de consultas, salas, médicos e convênios.",
      },
      { property: "og:title", content: "MedFlow — Gestão Integrada de Clínicas Médicas" },
      {
        property: "og:description",
        content:
          "Sistema web para gestão de clínicas médicas: cadastro de pacientes, agenda de consultas, salas, médicos e convênios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setUserEmail(data.user?.email ?? null);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setUserEmail(null);
    toast.success("Sessão encerrada.");
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Stethoscope className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">MedFlow</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button asChild variant="ghost" size="sm" className="gap-1.5">
              <Link to="/apresentacao">
                <Presentation className="h-4 w-4" />
                <span className="hidden sm:inline">Apresentação</span>
              </Link>
            </Button>
            {userEmail ? (
              <>
                <Button asChild size="sm">
                  <Link to="/dashboard">Abrir Painel</Link>
                </Button>
                <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-1.5">
                  <LogOut className="h-4 w-4" />
                  Sair
                </Button>
              </>
            ) : (
              <Button asChild size="sm">
                <Link to="/auth">Entrar</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b">
        <img
          src={clinicHeroImg}
          alt="Recepção moderna da clínica MedFlow com iluminação natural"
          width={1920}
          height={1088}
          className="h-[520px] sm:h-[600px] w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, oklch(0.16 0.025 220 / 0.86) 0%, oklch(0.18 0.025 220 / 0.62) 52%, oklch(0.18 0.025 220 / 0.18) 100%)",
          }}
        />
        <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-4 sm:px-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-foreground/85">
            Gestão de Clínicas Médicas & Consultórios
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight text-primary-foreground sm:text-6xl">
            Fluxo clínico preciso, da recepção ao consultório.
          </h1>
          <p className="mt-4 max-w-xl text-base sm:text-lg text-primary-foreground/85">
            Centralize prontuários de pacientes, agenda de consultas, salas de atendimento, corpo
            médico e convênios em um único painel sincronizado em tempo real.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="gap-2">
              <Link to={userEmail ? "/dashboard" : "/auth"}>
                {userEmail ? "Acessar Painel Clínico" : "Entrar no Sistema"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="gap-2"
            >
              <Link to="/apresentacao">
                <Presentation className="h-4 w-4" />
                Slides da Apresentação
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight">Módulos da Plataforma</h2>
          <p className="mt-2 text-muted-foreground">
            Desenvolvido pela equipe MedFlow com arquitetura full-stack, autenticação segura, cache
            reativo com TanStack Query e estado global com Zustand.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <div className="space-y-3 border-t pt-6">
            <LayoutDashboard className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-semibold">Dashboard & Pacientes</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Indicadores da clínica por unidade e CRUD completo de pacientes com busca por nome ou
              CPF e filtro por convênio.
            </p>
            <p className="font-mono text-xs text-primary">Demetrius de Moura</p>
          </div>

          <div className="space-y-3 border-t pt-6">
            <CalendarClock className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-semibold">Agenda Clínica & Salas</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Agendamento, edição de horário/médico, filtro por status e monitoramento detalhado de
              salas e equipamentos.
            </p>
            <p className="font-mono text-xs text-primary">James Emanoel</p>
          </div>

          <div className="space-y-3 border-t pt-6">
            <ShieldPlus className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-semibold">Médicos & Convênios</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Diretório do corpo médico com CRM e especialidade, aliado à relação completa de
              convênios credenciados ANS e carências.
            </p>
            <p className="font-mono text-xs text-primary">Thawana Dantas</p>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t bg-muted/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>MedFlow · Sistema de Gestão de Clínicas Médicas</span>
          <span>Equipe: Demetrius de Moura · James Emanoel · Thawana Dantas</span>
        </div>
      </footer>
    </div>
  );
}
