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
    architect: 1284.5,
    assessor: 612.18,
    escrow: 48902.0,
    user: 12480.0,
  },
  dailyLimit: 500,
  monthlyLimit: 5000,
  totalSpent: 124.6,
  setDailyLimit: (n) => set({ dailyLimit: n }),
  setMonthlyLimit: (n) => set({ monthlyLimit: n }),
  updateWallet: (key, amount) =>
    set((s) => ({ wallets: { ...s.wallets, [key]: Math.max(0, (s.wallets[key] ?? 0) + amount) } })),
}));
