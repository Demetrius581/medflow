import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Printer,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/apresentacao")({
  validateSearch: (search: Record<string, unknown>): { slide?: number } => {
    const n = Number(search["slide"]);
    if (Number.isInteger(n) && n >= 1 && n <= 7) {
      return { slide: n };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Apresentação do Projeto — MedFlow" },
      {
        name: "description",
        content:
          "Slides oficiais da apresentação do MedFlow com requisitos atendidos e contribuição de Demetrius, James e Thawana.",
      },
      { property: "og:title", content: "Apresentação do Projeto — MedFlow" },
      {
        property: "og:description",
        content:
          "Slides oficiais da apresentação do MedFlow com requisitos atendidos e contribuição de Demetrius, James e Thawana.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PresentationPage,
});

interface SlideSpec {
  id: number;
  title: string;
  render: () => React.ReactNode;
}

function SlideChrome({ page, total, section }: { page: number; total: number; section: string }) {
  return (
    <>
      <div className="flex items-center justify-between px-16 pt-12">
        <div className="flex items-center gap-4">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-xl"
            style={{ backgroundColor: "var(--slide-primary)", color: "var(--primary-foreground)" }}
          >
            <Stethoscope className="h-7 w-7" />
          </span>
          <span className="slide-kicker font-semibold" style={{ color: "var(--slide-primary)" }}>
            MedFlow · {section}
          </span>
        </div>
        <span
          className="slide-page rounded-full px-5 py-2 font-mono font-medium"
          style={{
            backgroundColor: "var(--slide-primary-soft)",
            color: "var(--slide-primary)",
          }}
        >
          {page} / {total}
        </span>
      </div>
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t px-16 py-6 slide-footer"
        style={{ borderColor: "var(--slide-border)", color: "var(--slide-muted)" }}
      >
        <span>MedFlow — Gestão de Clínicas Médicas e Consultórios</span>
        <span>Demetrius de Moura · James Emanoel · Thawana Dantas</span>
      </div>
    </>
  );
}

const SLIDES: SlideSpec[] = [
  {
    id: 1,
    title: "Capa — MedFlow",
    render: () => (
      <div className="slide-content flex flex-col justify-between">
        <SlideChrome page={1} total={7} section="Apresentação do Projeto" />
        <div className="px-16 pb-28">
          <p className="slide-kicker mb-6" style={{ color: "var(--slide-primary)" }}>
            Sistema Web Full-Stack para Clínicas Médicas
          </p>
          <h1 className="slide-title-lg font-bold max-w-[1400px]">
            MedFlow: gestão clínica integrada do cadastro ao atendimento.
          </h1>
          <p className="slide-subtitle mt-8 max-w-[1150px]" style={{ color: "var(--slide-muted)" }}>
            Prontuário de pacientes, agenda de consultas em tempo real, consultórios, corpo clínico
            e convênios ANS.
          </p>
          <div className="mt-14 grid grid-cols-3 gap-6 max-w-[1400px]">
            {[
              { name: "Demetrius de Moura", role: "Dashboard, Pacientes (CRUD) & Médicos" },
              { name: "James Emanoel", role: "Agenda (CRUD), Salas & Zustand" },
              { name: "Thawana Dantas", role: "Recursos, Convênios ANS & Interface" },
            ].map((m) => (
              <div
                key={m.name}
                className="rounded-2xl border p-8"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                <p className="slide-body-lg font-bold">{m.name}</p>
                <p className="slide-caption mt-2" style={{ color: "var(--slide-muted)" }}>
                  {m.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    title: "Arquitetura & Stack",
    render: () => (
      <div className="slide-content flex flex-col">
        <SlideChrome page={2} total={7} section="Arquitetura Técnica" />
        <div className="px-16 pt-10 flex-1">
          <h2 className="slide-title font-bold">Stack moderna e banco de dados real</h2>
          <div className="mt-12 grid grid-cols-3 gap-8">
            {[
              {
                k: "Frontend & Rotas",
                v: "React 19 + TanStack Router",
                d: "Navegação tipada entre /, /auth, /dashboard, /agenda, /recursos e /apresentacao com proteção de rotas.",
              },
              {
                k: "Dados & Cache",
                v: "TanStack Query v5",
                d: "Busca reativa com ensureQueryData, useSuspenseQuery, mutações tipadas e invalidação automática de cache.",
              },
              {
                k: "Estado Global",
                v: "Zustand + Persistência",
                d: "Armazena tema claro/escuro, unidade ativa da clínica e central de notificações em tempo real.",
              },
              {
                k: "Back-end & Banco",
                v: "PostgreSQL + Auth Cloud",
                d: "5 tabelas relacionais, políticas RLS por sessão autenticada e 4 registros pré-cadastrados em cada entidade.",
              },
              {
                k: "Design System",
                v: "Tailwind CSS v4 + shadcn/ui",
                d: "Tokens semânticos em OKLCH, modo claro/escuro, tipografia clínica e layout responsivo.",
              },
              {
                k: "Validação",
                v: "Zod + TypeScript Estrito",
                d: "Validação de CPF, datas e campos obrigatórios tanto no formulário quanto nas funções de servidor.",
              },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-2xl border p-8 flex flex-col justify-between min-h-[270px]"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                <div>
                  <p className="slide-kicker" style={{ color: "var(--slide-primary)" }}>
                    {item.k}
                  </p>
                  <p className="slide-body-lg font-bold mt-3">{item.v}</p>
                </div>
                <p className="slide-caption mt-4" style={{ color: "var(--slide-muted)" }}>
                  {item.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    title: "Requisitos Atendidos",
    render: () => (
      <div className="slide-content flex flex-col">
        <SlideChrome page={3} total={7} section="Matriz de Requisitos" />
        <div className="px-16 pt-10 flex-1">
          <h2 className="slide-title font-bold">100% dos requisitos do trabalho atendidos</h2>
          <div className="mt-10 grid grid-cols-2 gap-6">
            {[
              "Autenticação completa: Login, Cadastro, Logout e Esqueci minha senha (/auth e /reset-password)",
              "CRUD Completo 1: Pacientes (criar, buscar/filtrar por convênio, editar e excluir com confirmação)",
              "CRUD Completo 2: Consultas (agendar, filtrar por status, editar médico/sala/horário e excluir)",
              "3 Entidades de Exibição: Médicos (Demetrius), Salas (James) e Convênios ANS (Thawana)",
              "TanStack Query em todas as listagens e mutações com invalidação imediata",
              "Zustand gerenciando tema claro/escuro, unidade da clínica e notificações ativas",
              "Pré-cadastro no banco: 4 objetos iniciais em cada uma das 5 tabelas relacionais",
              "README.md completo na raiz + apresentação 16:9 exportável para PDF",
            ].map((req) => (
              <div
                key={req}
                className="flex items-start gap-5 rounded-2xl border p-7"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                <CheckCircle2
                  className="h-9 w-9 shrink-0 mt-1"
                  style={{ color: "var(--status-ok)" }}
                />
                <p className="slide-body font-medium">{req}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    title: "Demetrius de Moura",
    render: () => (
      <div className="slide-content flex flex-col">
        <SlideChrome page={4} total={7} section="Contribuição Individual (1/3)" />
        <div className="px-16 pt-12 grid grid-cols-12 gap-12">
          <div className="col-span-5 space-y-6">
            <span
              className="slide-badge inline-block rounded-full px-6 py-3 font-mono font-semibold"
              style={{
                backgroundColor: "var(--slide-primary-soft)",
                color: "var(--slide-primary)",
              }}
            >
              Integrante 01
            </span>
            <h2 className="slide-title font-bold">Demetrius de Moura</h2>
            <p className="slide-subtitle" style={{ color: "var(--slide-muted)" }}>
              Dashboard Geral, CRUD de Pacientes, Autenticação e Entidade Médicos.
            </p>
          </div>
          <div className="col-span-7 space-y-6">
            {[
              "Tela /dashboard: métricas dinâmicas da clínica (pacientes ativos, consultas, salas livres e convênios).",
              "CRUD Completo de Pacientes: cadastro validado com CPF e convênio, busca textual, edição e exclusão com diálogo de confirmação.",
              "Fluxo de Autenticação: telas /auth e /reset-password com login, cadastro, logout seguro e recuperação de senha.",
              "Entidade Médicos / Especialistas: modelagem no banco e exibição de CRM, especialidade, unidade e contato.",
            ].map((b) => (
              <div
                key={b}
                className="rounded-2xl border p-7 slide-body"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 5,
    title: "James Emanoel",
    render: () => (
      <div className="slide-content flex flex-col">
        <SlideChrome page={5} total={7} section="Contribuição Individual (2/3)" />
        <div className="px-16 pt-12 grid grid-cols-12 gap-12">
          <div className="col-span-5 space-y-6">
            <span
              className="slide-badge inline-block rounded-full px-6 py-3 font-mono font-semibold"
              style={{
                backgroundColor: "var(--slide-primary-soft)",
                color: "var(--slide-primary)",
              }}
            >
              Integrante 02
            </span>
            <h2 className="slide-title font-bold">James Emanoel</h2>
            <p className="slide-subtitle" style={{ color: "var(--slide-muted)" }}>
              Agenda Clínica, CRUD de Consultas, Entidade Salas e Estado Global Zustand.
            </p>
          </div>
          <div className="col-span-7 space-y-6">
            {[
              "Tela /agenda: visão completa de consultas com filtros rápidos por status (Agendada, Confirmada, Concluída, Cancelada).",
              "CRUD Completo de Consultas: criação vinculando paciente, médico e sala; edição de horário/status; cancelamento e exclusão.",
              "Entidade Salas / Consultórios: exibição de andar, unidade, capacidade, equipamentos médicos e disponibilidade.",
              "Estado Global Zustand: persistência de tema claro/escuro, seletor global de unidade da clínica e central de notificações.",
            ].map((b) => (
              <div
                key={b}
                className="rounded-2xl border p-7 slide-body"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 6,
    title: "Thawana Dantas",
    render: () => (
      <div className="slide-content flex flex-col">
        <SlideChrome page={6} total={7} section="Contribuição Individual (3/3)" />
        <div className="px-16 pt-12 grid grid-cols-12 gap-12">
          <div className="col-span-5 space-y-6">
            <span
              className="slide-badge inline-block rounded-full px-6 py-3 font-mono font-semibold"
              style={{
                backgroundColor: "var(--slide-primary-soft)",
                color: "var(--slide-primary)",
              }}
            >
              Integrante 03
            </span>
            <h2 className="slide-title font-bold">Thawana Dantas</h2>
            <p className="slide-subtitle" style={{ color: "var(--slide-muted)" }}>
              Painel de Recursos & Convênios ANS, Design System e Documentação.
            </p>
          </div>
          <div className="col-span-7 space-y-6">
            {[
              "Tela /recursos: painel unificado exibindo o corpo clínico (Médicos) e a rede de planos parceiros (Convênios).",
              "Entidade Convênios / Planos de Saúde: registro ANS, tipo de cobertura, prazos de carência e telefone de atendimento.",
              "Identidade Visual & CSS: tokens semânticos em OKLCH, modo escuro, componentes shadcn/ui e responsividade desktop/mobile.",
              "Apresentação & Documentação: slides interativos em /apresentacao prontos para PDF e README.md da equipe.",
            ].map((b) => (
              <div
                key={b}
                className="rounded-2xl border p-7 slide-body"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 7,
    title: "Demonstração & Encerramento",
    render: () => (
      <div className="slide-content flex flex-col justify-between">
        <SlideChrome page={7} total={7} section="Demonstração ao Vivo" />
        <div className="px-16 pb-28">
          <p className="slide-kicker mb-6" style={{ color: "var(--slide-primary)" }}>
            Pronto para demonstração
          </p>
          <h2 className="slide-title-lg font-bold max-w-[1400px]">
            Obrigado! Vamos navegar ao vivo pelo MedFlow.
          </h2>
          <div className="mt-14 grid grid-cols-3 gap-8">
            {[
              { step: "01", label: "Login & Segurança", desc: "Acesso autenticado, recuperação de senha e troca de tema/unidade via Zustand." },
              { step: "02", label: "CRUD em Tempo Real", desc: "Cadastro, edição e exclusão de pacientes e consultas refletidos no banco PostgreSQL." },
              { step: "03", label: "Entidades Integradas", desc: "Consulta de médicos (CRM), salas/equipamentos e convênios credenciados ANS." },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border p-8"
                style={{
                  backgroundColor: "var(--slide-surface)",
                  borderColor: "var(--slide-border)",
                }}
              >
                <p className="slide-kicker font-bold" style={{ color: "var(--slide-primary)" }}>
                  Etapa {s.step}
                </p>
                <p className="slide-body-lg font-bold mt-3">{s.label}</p>
                <p className="slide-caption mt-3" style={{ color: "var(--slide-muted)" }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
];

function ScaledSlideBox({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setScale(Math.min(width / 1920, height / 1080));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <div className="slide-wrapper" style={{ ["--scale" as string]: scale }}>
        {children}
      </div>
    </div>
  );
}

function PresentationPage() {
  const { slide: urlSlide } = Route.useSearch();
  const navigate = useNavigate();
  const currentIndex = Math.max(0, Math.min(SLIDES.length - 1, (urlSlide ?? 1) - 1));
  const [gridView, setGridView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, idx));
      void navigate({
        to: "/apresentacao",
        search: { slide: clamped + 1 },
        replace: true,
      });
    },
    [navigate],
  );

  useEffect(() => {
    const current = SLIDES[currentIndex];
    if (current) {
      document.title = `${currentIndex + 1}/${SLIDES.length} — ${current.title} | MedFlow`;
    }
  }, [currentIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goTo(currentIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(currentIndex - 1);
      } else if (e.key.toLowerCase() === "g") {
        setGridView((v) => !v);
      } else if (e.key === "Escape" && gridView) {
        setGridView(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIndex, goTo, gridView]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }

  const activeSlide = SLIDES[currentIndex] ?? SLIDES[0]!;

  return (
    <>
      <div className="no-print flex h-screen flex-col bg-muted/60">
        <header className="flex h-14 shrink-0 items-center justify-between border-b bg-card px-4">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm" className="gap-1.5">
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                MedFlow
              </Link>
            </Button>
            <span className="hidden sm:inline text-sm font-medium text-muted-foreground">
              Slide {currentIndex + 1} de {SLIDES.length} — {activeSlide.title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setGridView((v) => !v)}
              className="gap-1.5"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">{gridView ? "Slide atual" : "Grade"}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={toggleFullscreen} className="gap-1.5">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{isFullscreen ? "Sair" : "Tela cheia"}</span>
            </Button>
            <Button size="sm" onClick={() => window.print()} className="gap-1.5">
              <Printer className="h-4 w-4" />
              Imprimir / Salvar PDF
            </Button>
          </div>
        </header>

        {gridView ? (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    goTo(idx);
                    setGridView(false);
                  }}
                  className="group overflow-hidden rounded-xl border bg-card text-left shadow-sm transition hover:border-primary"
                >
                  <div className="aspect-video w-full overflow-hidden border-b">
                    <ScaledSlideBox>{s.render()}</ScaledSlideBox>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="font-medium">{s.title}</span>
                    <span className="font-mono text-muted-foreground">
                      {idx + 1}/{SLIDES.length}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="relative flex-1 p-3 sm:p-6"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const start = touchStartX.current;
              const end = e.changedTouches[0]?.clientX ?? null;
              if (start !== null && end !== null && Math.abs(end - start) > 45) {
                goTo(end < start ? currentIndex + 1 : currentIndex - 1);
              }
              touchStartX.current = null;
            }}
          >
            <div className="h-full w-full overflow-hidden rounded-xl border shadow-lg">
              <ScaledSlideBox>{activeSlide.render()}</ScaledSlideBox>
            </div>

            <div className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-card/95 px-3 py-1.5 shadow-md backdrop-blur-sm">
              <Button
                variant="ghost"
                size="icon"
                className="pointer-events-auto h-8 w-8 rounded-full"
                onClick={() => goTo(currentIndex - 1)}
                disabled={currentIndex === 0}
                aria-label="Slide anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="font-mono text-xs font-medium px-2">
                {currentIndex + 1} / {SLIDES.length}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="pointer-events-auto h-8 w-8 rounded-full"
                onClick={() => goTo(currentIndex + 1)}
                disabled={currentIndex === SLIDES.length - 1}
                aria-label="Próximo slide"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated print stack: renders all 7 slides at 1920x1080, one per PDF page */}
      <div className="print-slides-stack hidden">
        {SLIDES.map((s) => (
          <div key={s.id} className="print-slide-page">
            {s.render()}
          </div>
        ))}
      </div>
    </>
  );
}