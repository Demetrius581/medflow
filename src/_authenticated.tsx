import { useEffect } from "react";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, LogOut, Moon, Stethoscope, Sun } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useClinicStore, type ClinicUnit } from "@/store/clinic-store";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const theme = useClinicStore((s) => s.theme);
  const toggleTheme = useClinicStore((s) => s.toggleTheme);
  const activeUnit = useClinicStore((s) => s.activeUnit);
  const setActiveUnit = useClinicStore((s) => s.setActiveUnit);
  const notifications = useClinicStore((s) => s.notifications);
  const markAllNotificationsRead = useClinicStore((s) => s.markAllNotificationsRead);

  useEffect(() => {
    void useClinicStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function handleLogout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("Sessão encerrada.");
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Stethoscope className="h-5 w-5" />
              </span>
              <span>MedFlow</span>
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link
                to="/dashboard"
                className="rounded-md px-3 py-1.5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground [&.active]:bg-accent [&.active]:text-foreground"
              >
                Dashboard
              </Link>
              <Link
                to="/agenda"
                className="rounded-md px-3 py-1.5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground [&.active]:bg-accent [&.active]:text-foreground"
              >
                Agenda & Salas
              </Link>
              <Link
                to="/recursos"
                className="rounded-md px-3 py-1.5 font-medium text-muted-foreground hover:bg-accent hover:text-foreground [&.active]:bg-accent [&.active]:text-foreground"
              >
                Recursos & Convênios
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:block w-44">
              <Select value={activeUnit} onValueChange={(v) => setActiveUnit(v as ClinicUnit)}>
                <SelectTrigger aria-label="Selecionar unidade">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todas as Unidades">Todas as Unidades</SelectItem>
                  <SelectItem value="Unidade Centro">Unidade Centro</SelectItem>
                  <SelectItem value="Unidade Jardins">Unidade Jardins</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              size="icon"
              aria-label="Notificações"
              onClick={() => {
                markAllNotificationsRead();
                toast.info(
                  notifications[0]?.message ?? "Sem novas notificações no momento.",
                );
              }}
              className="relative"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {unreadCount}
                </span>
              ) : null}
            </Button>

            <Button
              variant="outline"
              size="icon"
              aria-label="Alternar tema"
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
