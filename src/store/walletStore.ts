import { create } from "zustand";

interface WalletStore {
  wallets: Record<string, number>;
  dailyLimit: number;
  monthlyLimit: number;
  totalSpent: number;
  setDailyLimit: (n: number) => void;
  setMonthlyLimit: (n: number) => void;
  updateWallet: (key: string, amount: number) => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  wallets: {
    architect: 0,
    assessor: 0,
    escrow: 0,
    user: 0,
  },
  dailyLimit: 5,
  monthlyLimit: 5,
  totalSpent: 0,
  setDailyLimit: (n) => set({ dailyLimit: Math.max(0, Math.min(5, n || 0)) }),
  setMonthlyLimit: (n) => set({ monthlyLimit: Math.max(0, Math.min(5, n || 0)) }),
  updateWallet: (key, amount) =>
    set((s) => ({ wallets: { ...s.wallets, [key]: Math.max(0, (s.wallets[key] ?? 0) + amount) } })),
}));
