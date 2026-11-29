import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ClinicTheme = "light" | "dark";
export type ClinicUnit = "Todas as Unidades" | "Unidade Centro" | "Unidade Jardins";

export type ClinicNotification = {
  id: string;
  title: string;
  message: string;
  kind: "info" | "success" | "warning";
  createdAt: string;
  read: boolean;
};

type ClinicStoreState = {
  theme: ClinicTheme;
  activeUnit: ClinicUnit;
  notifications: ClinicNotification[];
  setTheme: (theme: ClinicTheme) => void;
  toggleTheme: () => void;
  setActiveUnit: (unit: ClinicUnit) => void;
  addNotification: (input: {
    title: string;
    message: string;
    kind?: ClinicNotification["kind"];
  }) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
};

const INITIAL_NOTIFICATIONS: ClinicNotification[] = [
  {
    id: "welcome-1",
    title: "Agenda do dia sincronizada",
    message: "4 consultas pré-cadastradas estão prontas para acompanhamento nas unidades.",
    kind: "info",
    createdAt: "2026-11-29T12:00:00.000Z",
    read: false,
  },
  {
    id: "room-maint-1",
    title: "Sala Ortopedia 204 em manutenção",
    message: "Calibração preventiva do ultrassom portátil na Unidade Jardins.",
    kind: "warning",
    createdAt: "2026-11-29T14:15:00.000Z",
    read: false,
  },
];

const safeStorage = createJSONStorage<Partial<ClinicStoreState>>(() =>
  typeof window !== "undefined"
    ? window.localStorage
    : {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
);

export const useClinicStore = create<ClinicStoreState>()(
  persist(
    (set) => ({
      theme: "light",
      activeUnit: "Todas as Unidades",
      notifications: INITIAL_NOTIFICATIONS,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
      setActiveUnit: (activeUnit) => set({ activeUnit }),
      addNotification: ({ title, message, kind = "success" }) =>
        set((s) => ({
          notifications: [
            {
              id: ,
              title,
              message,
              kind,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...s.notifications,
          ].slice(0, 15),
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      dismissNotification: (id) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id),
        })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: "medflow-clinic-preferences",
      storage: safeStorage,
      skipHydration: true,
      partialize: (state) => ({
        theme: state.theme,
        activeUnit: state.activeUnit,
        notifications: state.notifications,
      }),
    },
  ),
);
