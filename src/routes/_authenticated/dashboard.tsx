import { useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CalendarCheck2,
  DoorOpen,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PatientDialog } from "@/components/patient-dialog";
import { deletePatientFn } from "@/lib/clinic.functions";
import {
  appointmentsQueryOptions,
  healthPlansQueryOptions,
  patientsQueryOptions,
  roomsQueryOptions,
} from "@/lib/clinic-queries";
import { filterByUnit, formatDateBr, type PatientDTO } from "@/lib/clinic-types";
import { useClinicStore } from "@/store/clinic-store";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard & Pacientes — MedFlow" },
      {
        name: "description",
        content: "Painel geral de indicadores da clínica e gestão completa de pacientes.",
      },
      { property: "og:title", content: "Dashboard & Pacientes — MedFlow" },
      {
        property: "og:description",
        content: "Painel geral de indicadores da clínica e gestão completa de pacientes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(patientsQueryOptions()),
      context.queryClient.ensureQueryData(appointmentsQueryOptions()),
      context.queryClient.ensureQueryData(roomsQueryOptions()),
      context.queryClient.ensureQueryData(healthPlansQueryOptions()),
    ]);
  },
  errorComponent: DashboardError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Painel não encontrado.</p>,
  component: DashboardPage,
});

function DashboardError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <div role="alert" className="rounded-lg border border-destructive/30 bg-status-danger-bg p-6">
      <p className="font-medium text-status-danger">Não foi possível carregar os dados clínicos.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <Button className="mt-4" size="sm" onClick={() => void router.invalidate()}>
        Tentar novamente
      </Button>
    </div>
  );
}

function DashboardPage() {
  const queryClient = useQueryClient();
  const deletePatient = useServerFn(deletePatientFn);
  const activeUnit = useClinicStore((s) => s.activeUnit);
  const addNotification = useClinicStore((s) => s.addNotification);

  const { data: patients } = useSuspenseQuery(patientsQueryOptions());
  const { data: appointments } = useSuspenseQuery(appointmentsQueryOptions());
  const { data: rooms } = useSuspenseQuery(roomsQueryOptions());
  const { data: healthPlans } = useSuspenseQuery(healthPlansQueryOptions());

  const [searchTerm, setSearchTerm] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientDTO | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<PatientDTO | null>(null);

  const unitPatients = useMemo(() => filterByUnit(patients, activeUnit), [patients, activeUnit]);
  const unitAppointments = useMemo(
    () => filterByUnit(appointments, activeUnit),
    [appointments, activeUnit],
  );
  const unitRooms = useMemo(() => filterByUnit(rooms, activeUnit), [rooms, activeUnit]);

  const filteredPatients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return unitPatients.filter((p) => {
      if (planFilter === "none" && p.health_plan_id !== null) return false;
      if (planFilter !== "all" && planFilter !== "none" && p.health_plan_id !== planFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.cpf.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        (p.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [unitPatients, searchTerm, planFilter]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePatient({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["clinic", "patients"] });
      void queryClient.invalidateQueries({ queryKey: ["clinic", "appointments"] });
      if (deletingPatient) {
        toast.success(`Paciente ${deletingPatient.full_name} excluído.`);
        addNotification({
          title: "Paciente removido",
          message: `${deletingPatient.full_name} foi excluído do cadastro.`,
          kind: "warning",
        });
      }
      setDeletingPatient(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Erro ao excluir paciente.");
    },
  });

  const activeAppointmentsCount = unitAppointments.filter((a) => a.status !== "Cancelada").length;
  const availableRoomsCount = unitRooms.filter((r) => r.status === "Disponível").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Módulo 1 · Demetrius de Moura
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Dashboard Geral & Pacientes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Exibindo indicadores de <span className="font-medium text-foreground">{activeUnit}</span>.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingPatient(null);
            setDialogOpen(true);
          }}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Novo paciente
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Métricas clínicas">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Pacientes ativos</p>
              <p className="mt-1.5 font-display text-3xl font-bold">{unitPatients.length}</p>
            </div>
            <Users className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Consultas ativas</p>
              <p className="mt-1.5 font-display text-3xl font-bold">{activeAppointmentsCount}</p>
            </div>
            <CalendarCheck2 className="h-5 w-5 text-status-info" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Salas disponíveis</p>
              <p className="mt-1.5 font-display text-3xl font-bold">
                {availableRoomsCount}
                <span className="text-base font-normal text-muted-foreground">
                  /{unitRooms.length}
                </span>
              </p>
            </div>
            <DoorOpen className="h-5 w-5 text-status-ok" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Convênios credenciados</p>
              <p className="mt-1.5 font-display text-3xl font-bold">{healthPlans.length}</p>
            </div>
            <ShieldCheck className="h-5 w-5 text-primary" />
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold">Cadastro de Pacientes (CRUD)</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome, CPF ou telefone..."
                className="pl-9"
              />
            </div>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="w-full sm:w-52" aria-label="Filtrar por convênio">
                <SelectValue placeholder="Filtrar convênio" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os convênios</SelectItem>
                <SelectItem value="none">Particular</SelectItem>
                {healthPlans.map((hp) => (
                  <SelectItem key={hp.id} value={hp.id}>
                    {hp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paciente</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead>Nascimento</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Convênio</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-28 text-center text-muted-foreground">
                      Nenhum paciente encontrado para os filtros aplicados.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPatients.map((patient) => (
                    <TableRow key={patient.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{patient.full_name}</div>
                        {patient.notes ? (
                          <p className="max-w-xs truncate text-xs text-muted-foreground">
                            {patient.notes}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{patient.cpf}</TableCell>
                      <TableCell className="text-sm">{formatDateBr(patient.birth_date)}</TableCell>
                      <TableCell>
                        <div className="text-sm">{patient.phone}</div>
                        {patient.email ? (
                          <div className="text-xs text-muted-foreground">{patient.email}</div>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Badge variant={patient.health_plan_name ? "secondary" : "outline"}>
                          {patient.health_plan_name ?? "Particular"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {patient.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Editar ${patient.full_name}`}
                            onClick={() => {
                              setEditingPatient(patient);
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Excluir ${patient.full_name}`}
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeletingPatient(patient)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      <PatientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        patient={editingPatient}
        healthPlans={healthPlans}
      />

      <AlertDialog open={Boolean(deletingPatient)} onOpenChange={(o) => !o && setDeletingPatient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir paciente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação removerá permanentemente o cadastro de{" "}
              <span className="font-semibold text-foreground">{deletingPatient?.full_name}</span> e
              suas consultas vinculadas do banco de dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingPatient && deleteMutation.mutate(deletingPatient.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Confirmar exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}