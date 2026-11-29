import { useMemo } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Building2, Mail, Phone, ShieldCheck, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { doctorsQueryOptions, healthPlansQueryOptions } from "@/lib/clinic-queries";
import { filterByUnit } from "@/lib/clinic-types";
import { useClinicStore } from "@/store/clinic-store";

export const Route = createFileRoute("/_authenticated/recursos")({
  head: () => ({
    meta: [
      { title: "Médicos & Convênios — MedFlow" },
      {
        name: "description",
        content: "Corpo clínico de especialistas com CRM e catálogo de convênios credenciados ANS.",
      },
      { property: "og:title", content: "Médicos & Convênios — MedFlow" },
      {
        property: "og:description",
        content: "Corpo clínico de especialistas com CRM e catálogo de convênios credenciados ANS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(doctorsQueryOptions()),
      context.queryClient.ensureQueryData(healthPlansQueryOptions()),
    ]);
  },
  errorComponent: RecursosError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Recursos não encontrados.</p>,
  component: RecursosPage,
});

function RecursosError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <div role="alert" className="rounded-lg border border-destructive/30 bg-status-danger-bg p-6">
      <p className="font-medium text-status-danger">Erro ao carregar médicos e convênios.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <Button className="mt-4" size="sm" onClick={() => void router.invalidate()}>
        Tentar novamente
      </Button>
    </div>
  );
}

function RecursosPage() {
  const activeUnit = useClinicStore((s) => s.activeUnit);
  const { data: doctors } = useSuspenseQuery(doctorsQueryOptions());
  const { data: healthPlans } = useSuspenseQuery(healthPlansQueryOptions());

  const unitDoctors = useMemo(() => filterByUnit(doctors, activeUnit), [doctors, activeUnit]);

  return (
    <div className="space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Módulo 3 · Thawana Dantas
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          Painel de Recursos & Convênios
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Corpo clínico credenciado em{" "}
          <span className="font-medium text-foreground">{activeUnit}</span> e planos de saúde
          conveniados.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold">Médicos / Especialistas</h2>
            <p className="text-sm text-muted-foreground">
              Entidade de exibição (Demetrius de Moura) — registro CRM, especialidade e contato.
            </p>
          </div>
          <Badge variant="secondary">{unitDoctors.length} profissionais</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {unitDoctors.map((doc) => (
            <Card key={doc.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <div>
                      <CardTitle className="text-base">{doc.name}</CardTitle>
                      <p className="text-sm text-primary font-medium">{doc.specialty}</p>
                    </div>
                  </div>
                  <Badge variant={doc.status === "Ativo" ? "secondary" : "outline"}>
                    {doc.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-2 text-sm text-muted-foreground">
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="font-mono text-xs font-medium text-foreground">{doc.crm}</span>
                  <span className="inline-flex items-center gap-1 text-xs">
                    <Building2 className="h-3.5 w-3.5" />
                    {doc.unit}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    {doc.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {doc.phone}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold">Convênios & Planos de Saúde</h2>
            <p className="text-sm text-muted-foreground">
              Entidade de exibição (Thawana Dantas) — código ANS, cobertura e prazos de carência.
            </p>
          </div>
          <Badge variant="secondary">{healthPlans.length} convênios ativos</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {healthPlans.map((plan) => (
            <Card key={plan.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-status-ok-bg text-status-ok">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <CardTitle className="text-base">{plan.name}</CardTitle>
                      <p className="font-mono text-xs text-muted-foreground">
                        Registro ANS {plan.ans_code}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-status-ok-bg text-status-ok hover:bg-status-ok-bg">
                    {plan.active ? "Credenciado" : "Inativo"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 border-t pt-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Cobertura</span>
                  <span className="font-medium text-right">{plan.coverage_type}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Carência</span>
                  <span className="text-right text-foreground/90">{plan.grace_period}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Central do convênio</span>
                  <span className="font-mono text-xs">{plan.contact_phone}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}