import { create } from "zustand";

export type AgentKey = "architect" | "assessor" | "escrow";
export type NodeState = "idle" | "active" | "warning" | "error";
export type TxStatus = "pending" | "confirmed" | "failed";
export type DeployStatus = "idle" | "provisioning" | "deploying" | "live" | "failed";

export interface FloatingLabel {
  id: number;
  agent: AgentKey;
  text: string;
}

export interface LogEntry {
  id: number;
  time: string;
  agent: AgentKey | "system";
  message: string;
  tone: "primary" | "warning" | "success" | "muted" | "danger";
}

export interface Transaction {
  id: number;
  from: string;
  to: string;
  amount: number;
  hash: string;
  fullHash: string;
  timestamp: string;
  status: TxStatus;
  kind: "deployment" | "scan" | "bounty" | "infra";
}

export interface DeploymentItem {
  key: string;
  label: string;
  progress: number;
  status: DeployStatus;
}

interface SimStore {
  running: boolean;
  completed: boolean;
  prompt: string;

  agents: Record<AgentKey, NodeState>;
  flows: {
    architectAssessor: boolean;
    assessorEscrow: boolean;
    escrowPayment: boolean;
  };
  paymentRipple: number;
  labels: FloatingLabel[];

  deployments: Record<string, DeploymentItem>;
  logs: LogEntry[];
  transactions: Transaction[];
  newTxId: number | null;

  wallets: Record<AgentKey | "user", number>;
  totalSpent: number;
  dailyBudget: number;

  start: (prompt: string) => void;
  reset: () => void;
  dismissComplete: () => void;
}

const fmt = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
};

const rHash = () => {
  const h = "0123456789abcdef";
  let s = "0x";
  for (let i = 0; i < 64; i++) s += h[Math.floor(Math.random() * 16)];
  return s;
};

const shortH = (h: string) => `${h.slice(0, 6)}…${h.slice(-4)}`;

let lid = 0;
let labelId = 0;
let txId = 100;
const timers: ReturnType<typeof setTimeout>[] = [];
const intervals: ReturnType<typeof setInterval>[] = [];
const clearAll = () => {
  timers.forEach(clearTimeout);
  intervals.forEach(clearInterval);
  timers.length = 0;
  intervals.length = 0;
};

const seedTx = (): Transaction[] => {
  const mk = (
    from: string,
    to: string,
    amount: number,
    kind: Transaction["kind"],
    minsAgo: number
  ): Transaction => {
    const fh = rHash();
    const d = new Date(Date.now() - minsAgo * 60000);
    return {
      id: txId++,
      from,
      to,
      amount,
      hash: shortH(fh),
      fullHash: fh,
      timestamp: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
      status: "confirmed",
      kind,
    };
  };
  return [
    mk("Escrow Agent", "Assessor Agent", 2.0, "bounty", 2),
    mk("User Wallet", "Architect Agent", 50.0, "deployment", 7),
    mk("Architect Agent", "Infra Provider", 1.2, "infra", 12),
    mk("Escrow Agent", "Architect Agent", 2.0, "bounty", 18),
    mk("Assessor Agent", "Infra Provider", 0.4, "scan", 25),
  ];
};

const initialDeps = (): Record<string, DeploymentItem> => ({
  backend:  { key: "backend",  label: "API Service",    progress: 0, status: "idle" },
  database: { key: "database", label: "PostgreSQL DB",  progress: 0, status: "idle" },
  domain:   { key: "domain",   label: "TLS / CDN Edge", progress: 0, status: "idle" },
});

export const useStore = create<SimStore>((set, get) => ({
  running: false,
  completed: false,
  prompt: "",
  agents: { architect: "idle", assessor: "idle", escrow: "idle" },
  flows: { architectAssessor: false, assessorEscrow: false, escrowPayment: false },
  paymentRipple: 0,
  labels: [],
  deployments: initialDeps(),
  logs: [],
  transactions: seedTx(),
  newTxId: null,
  wallets: { architect: 1284.5, assessor: 612.18, escrow: 48902.0, user: 12480.0 },
  totalSpent: 124.6,
  dailyBudget: 500,

  dismissComplete: () => set({ completed: false }),

  reset: () => {
    clearAll();
    set({
      running: false,
      completed: false,
      agents: { architect: "idle", assessor: "idle", escrow: "idle" },
      flows: { architectAssessor: false, assessorEscrow: false, escrowPayment: false },
      paymentRipple: 0,
      labels: [],
      deployments: initialDeps(),
      logs: [],
      transactions: seedTx(),
      newTxId: null,
      totalSpent: 124.6,
      wallets: { architect: 1284.5, assessor: 612.18, escrow: 48902.0, user: 12480.0 },
    });
  },

  start: (prompt: string) => {
    clearAll();
    set({
      running: true,
      completed: false,
      prompt,
      agents: { architect: "idle", assessor: "idle", escrow: "idle" },
      flows: { architectAssessor: false, assessorEscrow: false, escrowPayment: false },
      paymentRipple: 0,
      labels: [],
      deployments: initialDeps(),
      logs: [],
    });

    const log = (
      agent: LogEntry["agent"],
      message: string,
      tone: LogEntry["tone"] = "muted"
    ) =>
      set((s) => ({
        logs: [...s.logs.slice(-80), { id: lid++, time: fmt(), agent, message, tone }],
      }));

    const label = (agent: AgentKey, text: string, ttl = 2400) => {
      const id = labelId++;
      set((s) => ({ labels: [...s.labels, { id, agent, text }] }));
      timers.push(setTimeout(() => {
        set((s) => ({ labels: s.labels.filter((l) => l.id !== id) }));
      }, ttl));
    };

    const setAgent = (k: AgentKey, state: NodeState) =>
      set((s) => ({ agents: { ...s.agents, [k]: state } }));

    const setDep = (k: string, patch: Partial<DeploymentItem>) =>
      set((s) => ({ deployments: { ...s.deployments, [k]: { ...s.deployments[k], ...patch } } }));

    const animDep = (k: string, dur: number, final: DeployStatus) => {
      const start = Date.now();
      const iv = setInterval(() => {
        const p = Math.min(100, ((Date.now() - start) / dur) * 100);
        setDep(k, { progress: p });
        if (p >= 100) { clearInterval(iv); setDep(k, { status: final, progress: 100 }); }
      }, 80);
      intervals.push(iv);
    };

    const transfer = (
      fromKey: AgentKey | "user" | null,
      toKey: AgentKey | "user" | null,
      fromLabel: string,
      toLabel: string,
      amount: number,
      kind: Transaction["kind"]
    ) => {
      const fh = rHash();
      const tx: Transaction = {
        id: txId++,
        from: fromLabel,
        to: toLabel,
        amount,
        hash: shortH(fh),
        fullHash: fh,
        timestamp: fmt().slice(0, 5),
        status: "pending",
        kind,
      };
      set((s) => {
        const w = { ...s.wallets };
        if (fromKey) w[fromKey] = Math.max(0, w[fromKey] - amount);
        if (toKey) w[toKey] = w[toKey] + amount;
        const spent = fromKey ? s.totalSpent + amount : s.totalSpent;
        return { wallets: w, totalSpent: spent, transactions: [tx, ...s.transactions].slice(0, 60), newTxId: tx.id };
      });
      timers.push(setTimeout(() => {
        set((s) => ({ transactions: s.transactions.map((t) => t.id === tx.id ? { ...t, status: "confirmed" } : t) }));
      }, 1400));
      timers.push(setTimeout(() => set({ newTxId: null }), 2400));
    };

    // === SIMULATION TIMELINE ===
    log("architect", "Architect Agent initialising…", "primary");
    setAgent("architect", "active");
    label("architect", "Parsing task");
    transfer("user", "architect", "User Wallet", "Architect Agent", 50, "deployment");

    timers.push(setTimeout(() => {
      log("architect", `Generating codebase for: "${prompt.slice(0, 52)}${prompt.length > 52 ? "…" : ""}"`, "primary");
      setDep("backend", { status: "provisioning" });
      setDep("database", { status: "provisioning" });
      log("system", "Provisioning API service in us-east-1…");
      log("system", "Provisioning PostgreSQL replica…");
      animDep("backend", 4200, "live");
      animDep("database", 5100, "live");
      transfer("architect", null, "Architect Agent", "Infra Provider", 1.4, "infra");
    }, 900));

    timers.push(setTimeout(() => {
      setDep("backend", { status: "deploying" });
      log("architect", "First commit pushed → forge://build-4af9", "primary");
      label("architect", "Building");
    }, 3200));

    timers.push(setTimeout(() => {
      setDep("domain", { status: "provisioning" });
      animDep("domain", 3000, "live");
      log("system", "Issuing TLS cert via Let's Encrypt…");
      transfer("architect", null, "Architect Agent", "Infra Provider", 0.85, "infra");
    }, 4200));

    timers.push(setTimeout(() => {
      set((s) => ({ flows: { ...s.flows, architectAssessor: true } }));
      log("architect", "Edge deployment live at v0.locus.run/4af9", "primary");
      label("architect", "Live ✓");
    }, 5800));

    timers.push(setTimeout(() => {
      setAgent("assessor", "active");
      label("assessor", "Scanning");
      log("assessor", "Assessor Agent initiated security scan…", "warning");
      transfer("assessor", null, "Assessor Agent", "Infra Provider", 0.3, "scan");
    }, 6400));

    timers.push(setTimeout(() => {
      log("assessor", "Auditing dependency tree — 412 packages…", "warning");
    }, 7600));

    timers.push(setTimeout(() => {
      log("assessor", "0 critical, 2 low-severity findings detected.", "warning");
      label("assessor", "Proof signed");
    }, 9000));

    timers.push(setTimeout(() => {
      set((s) => ({ flows: { ...s.flows, assessorEscrow: true } }));
      log("assessor", "Audit signed: 0xa19f…b3d2", "warning");
      setAgent("escrow", "active");
      label("escrow", "Releasing");
    }, 9800));

    timers.push(setTimeout(() => {
      log("escrow", "Escrow releasing $2.00 USDC bounties…", "success");
      set((s) => ({ flows: { ...s.flows, escrowPayment: true }, paymentRipple: s.paymentRipple + 1 }));
      transfer("escrow", "assessor", "Escrow Agent", "Assessor Agent", 2.0, "bounty");
    }, 10600));

    timers.push(setTimeout(() => {
      log("escrow", "Settlement confirmed in block #18,492,103.", "success");
      transfer("escrow", "architect", "Escrow Agent", "Architect Agent", 2.0, "bounty");
      setAgent("architect", "idle");
      setAgent("assessor", "idle");
      set((s) => ({ flows: { architectAssessor: false, assessorEscrow: false, escrowPayment: false } }));
    }, 12200));

    timers.push(setTimeout(() => {
      setAgent("escrow", "idle");
      log("system", "All agents settled. Mission complete.", "success");
      set({ running: false, completed: true });
    }, 13400));
  },
}));
