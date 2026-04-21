export type AgentKey = "architect" | "assessor" | "escrow";
export type AgentStatus = "idle" | "active" | "warning" | "error" | "offline";

export interface AgentMetric {
  label: string;
  value: string;
  delta?: string;
  up?: boolean;
}

export interface AgentEvent {
  id: string;
  time: string;
  type: "deploy" | "audit" | "payment" | "error" | "info";
  message: string;
  detail?: string;
}

export interface MockAgent {
  key: AgentKey;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  wallet: number;
  network: string;
  uptime: string;
  uptimePct: number;
  tasksCompleted: number;
  activeTask: string;
  lastSeen: string;
  color: string;
  metrics: AgentMetric[];
  recentEvents: AgentEvent[];
  capabilities: string[];
  region: string;
  version: string;
}

export const MOCK_AGENTS: MockAgent[] = [];

const AGENT_META: Record<AgentKey, { name: string; role: string; color: string }> = {
  architect: { name: "Architect Agent", role: "Build & Deploy", color: "#4fc3f7" },
  assessor: { name: "Assessor Agent", role: "Security & Audit", color: "#f59e0b" },
  escrow: { name: "Escrow Agent", role: "Programmable Pay", color: "#34d399" },
};

const emptyAgent = (key: AgentKey): MockAgent => ({
  key,
  name: AGENT_META[key].name,
  role: AGENT_META[key].role,
  description: "No agent activity yet.",
  status: "idle",
  wallet: 0,
  network: "Locus L2",
  uptime: "0%",
  uptimePct: 0,
  tasksCompleted: 0,
  activeTask: "Awaiting mission",
  lastSeen: "Never",
  color: AGENT_META[key].color,
  metrics: [],
  recentEvents: [],
  capabilities: [],
  region: "unassigned",
  version: "n/a",
});

export const getAgent = (key: AgentKey): MockAgent =>
  MOCK_AGENTS.find((a) => a.key === key) ?? emptyAgent(key);
