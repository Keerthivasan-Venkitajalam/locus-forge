import { create } from "zustand";
import { config } from "@/config/config";

interface SettingsStore {
  simulationMode: boolean;
  apiBaseUrl: string;
  wsUrl: string;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  toggleSimulation: () => void;
  setApiBaseUrl: (url: string) => void;
  setWsUrl: (url: string) => void;
  toggleNotifications: () => void;
  toggleSound: () => void;
  resetDemo: () => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  simulationMode: config.simulationMode,
  apiBaseUrl: config.apiBaseUrl,
  wsUrl: config.wsUrl,
  notificationsEnabled: true,
  soundEnabled: false,
  toggleSimulation: () => set((s) => ({ simulationMode: !s.simulationMode })),
  setApiBaseUrl: (url) => set({ apiBaseUrl: url }),
  setWsUrl: (url) => set({ wsUrl: url }),
  toggleNotifications: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  resetDemo: () =>
    set({
      simulationMode: true,
      apiBaseUrl: "",
      wsUrl: "",
    }),
}));
