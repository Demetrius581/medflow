import { useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarPlus, Clock, DoorOpen, Pencil, Trash2, Users } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppointmentDialog } from "@/components/appointment-dialog";
import { deleteAppointmentFn } from "@/lib/clinic.functions";
import {
  appointmentsQueryOptions,
  doctorsQueryOptions,
  patientsQueryOptions,
  roomsQueryOptions,
} from "@/lib/clinic-queries";
import {
  APPOINTMENT_STATUSES,
  filterByUnit,
  formatDateTimeBr,
  type AppointmentDTO,
  type AppointmentStatus,
} from "@/lib/clinic-types";
import { useClinicStore } from "@/store/clinic-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda Clínica & Salas — MedFlow" },
      {
        name: "description",
        content: "Gerencie agendamentos médicos por status e acompanhe a ocupação dos consultórios.",
      },
      { property: "og:title", content: "Agenda Clínica & Salas — MedFlow" },
      {
        property: "og:description",
        content: "Gerencie agendamentos médicos por status e acompanhe a ocupação dos consultórios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(appointmentsQueryOptions()),
      context.queryClient.ensureQueryData(patientsQueryOptions()),
      context.queryClient.ensureQueryData(doctorsQueryOptions()),
      context.queryClient.ensureQueryData(roomsQueryOptions()),
    ]);
  },
  errorComponent: AgendaError,
  notFoundComponent: () => <p className="text-sm text-muted-foreground">Agenda não encontrada.</p>,
  component: AgendaPage,
});

function AgendaError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <div role="alert" className="rounded-lg border border-destructive/30 bg-status-danger-bg p-6">
      <p className="font-medium text-status-danger">Erro ao carregar a agenda clínica.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <Button className="mt-4" size="sm" onClick={() => void router.invalidate()}>
        Tentar novamente
      </Button>
    </div>
  );
}

function appointmentStatusClass(status: AppointmentStatus): string {
  switch (status) {
    case "Confirmada":
      return "bg-status-ok-bg text-status-ok";
    case "Agendada":
      return "bg-status-info-bg text-status-info";
    case "Concluída":
      return "bg-secondary text-secondary-foreground";
    case "Cancelada":
      return "bg-status-danger-bg text-status-danger";
  }
}

function roomStatusClass(status: string): string {
  if (status === "Disponível") return "bg-status-ok-bg text-status-ok";
  if (status === "Em Atendimento") return "bg-status-info-bg text-status-info";
  return "bg-status-warn-bg text-status-warn";
}

function AgendaPage() {
  const queryClient = useQueryClient();
  const deleteAppointment = useServerFn(deleteAppointmentFn);
  const activeUnit = useClinicStore((s) => s.activeUnit);
  const addNotification = useClinicStore((s) => s.addNotification);

  const { data: appointments } = useSuspenseQuery(appointmentsQueryOptions());
  const { data: patients } = useSuspenseQuery(patientsQueryOptions());
  const { data: doctors } = useSuspenseQuery(doctorsQueryOptions());
  const { data: rooms } = useSuspenseQuery(roomsQueryOptions());

  const [statusFilter, setStatusFilter] = useState<string>("Todas");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAppt, setEditingAppt] = useState<AppointmentDTO | null>(null);
  const [deletingAppt, setDeletingAppt] = useState<AppointmentDTO | null>(null);

  const unitAppointments = useMemo(
    () => filterByUnit(appointments, activeUnit),
    [appointments, activeUnit],
  );
  const unitRooms = useMemo(() => filterByUnit(rooms, activeUnit), [rooms, activeUnit]);

  const visibleAppointments = useMemo(() => {
    if (statusFilter === "Todas") return unitAppointments;
    return unitAppointments.filter((a) => a.status === statusFilter);
  }, [unitAppointments, statusFilter]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAppointment({ data: { id } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["clinic", "appointments"] });
      if (deletingAppt) {
        toast.success("Consulta removida da agenda.");
        addNotification({
          title: "Consulta excluída",
          message: `Agendamento de ${deletingAppt.patient_name} foi removido.`,
          kind: "warning",
        });
      }
      setDeletingAppt(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Erro ao excluir consulta.");
    },
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Módulo 2 · James Emanoel
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Agenda Clínica & Salas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gestão completa de consultas e monitoramento dos consultórios em{" "}
            <span className="font-medium text-foreground">{activeUnit}</span>.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingAppt(null);
            setDialogOpen(true);
          }}
          className="gap-2 self-start sm:self-auto"
          disabled={patients.length === 0}
        >
          <CalendarPlus className="h-4 w-4" />
          Agendar consulta
        </Button>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Consultas Agendadas (CRUD)</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por status">
            {["Todas", ...APPOINTMENT_STATUSES].map((st) => (
              <Button
                key={st}
                size="sm"
                variant={statusFilter === st ? "default" : "outline"}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        {visibleAppointments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Nenhuma consulta encontrada com status "{statusFilter}".
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visibleAppointments.map((appt) => (
              <Card key={appt.id} className="transition-colors hover:border-primary/40">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-semibold text-foreground">
                        {appt.patient_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {appt.doctor_name} · {appt.doctor_specialty}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                        appointmentStatusClass(appt.status),
                      )}
                    >
                      {appt.status}
                    </span>
                  </div>

                  <p className="text-sm text-foreground/90">{appt.reason}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-3 font-mono">
                      <span className="inline-flex items-center gap-1 text-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {formatDateTimeBr(appt.scheduled_at)}
                      </span>
                      <span>
                        {appt.room_name} · {appt.unit}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Editar consulta de ${appt.patient_name}`}
                        onClick={() => {
                          setEditingAppt(appt);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        aria-label={`Excluir consulta de ${appt.patient_name}`}
                        onClick={() => setDeletingAppt(appt)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Salas & Consultórios</h2>
          <p className="text-sm text-muted-foreground">
            Entidade de exibição (James Emanoel) — capacidade, equipamentos e status operacional.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {unitRooms.map((room) => (
            <Card key={room.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <DoorOpen className="h-4 w-4 text-primary shrink-0" />
                    {room.name}
                  </CardTitle>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-medium shrink-0",
                      roomStatusClass(room.status),
                    )}
                  >
                    {room.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {room.floor} · {room.unit}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Users className="h-3 w-3" />
                    {room.capacity} pessoas
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">Equipamentos:</span> {room.equipment}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        appointment={editingAppt}
        patients={patients}
        doctors={doctors}
        rooms={rooms}
      />

      <AlertDialog open={Boolean(deletingAppt)} onOpenChange={(o) => !o && setDeletingAppt(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir consulta?</AlertDialogTitle>
            <AlertDialogDescription>
              Confirma a exclusão da consulta de{" "}
              <span className="font-semibold text-foreground">{deletingAppt?.patient_name}</span> com{" "}
              {deletingAppt?.doctor_name}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingAppt && deleteMutation.mutate(deletingAppt.id)}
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