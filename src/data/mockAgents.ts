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

export const MOCK_AGENTS: MockAgent[] = [
  {
    key: "architect",
    name: "Architect Agent",
    role: "Build & Deploy",
    description:
      "Autonomous senior engineer. Parses prompts, scaffolds production-grade codebases, provisions cloud infrastructure, and delivers running deployments in under 15 seconds.",
    status: "idle",
    wallet: 1284.5,
    network: "Locus L2",
    uptime: "99.97%",
    uptimePct: 99.97,
    tasksCompleted: 248,
    activeTask: "Awaiting next deployment task",
    lastSeen: "2 min ago",
    color: "#4fc3f7",
    region: "us-east-1",
    version: "v2.4.1",
    capabilities: [
      "Code generation",
      "Infrastructure provisioning",
      "CI/CD pipeline setup",
      "Git operations",
      "Dependency management",
      "Docker containerization",
    ],
    metrics: [
      { label: "Deployments", value: "248", delta: "+12", up: true },
      { label: "Avg Deploy Time", value: "11.4s", delta: "-0.8s", up: true },
      { label: "Success Rate", value: "98.4%", delta: "+0.2%", up: true },
      { label: "Infra Spend", value: "$342.10", delta: "+$18.40", up: false },
    ],
    recentEvents: [
      { id: "e1", time: "10:42:18", type: "deploy", message: "Deployment live at v0.locus.run/4af9", detail: "Next.js SaaS starter" },
      { id: "e2", time: "10:42:02", type: "info", message: "TLS certificate issued successfully" },
      { id: "e3", time: "10:41:48", type: "deploy", message: "Docker image pushed to registry" },
      { id: "e4", time: "10:41:30", type: "info", message: "PostgreSQL replica provisioned" },
      { id: "e5", time: "10:41:10", type: "deploy", message: "Initial commit pushed → forge://build-4af9" },
      { id: "e6", time: "10:40:55", type: "info", message: "Parsing prompt and generating scaffold" },
    ],
  },
  {
    key: "assessor",
    name: "Assessor Agent",
    role: "Security & Audit",
    description:
      "Autonomous security engineer. Scans every API route, dependency, and secret. Audits for vulnerabilities, signs a tamper-proof proof on-chain, and reports findings to the escrow contract.",
    status: "idle",
    wallet: 612.18,
    network: "Locus L2",
    uptime: "99.91%",
    uptimePct: 99.91,
    tasksCompleted: 231,
    activeTask: "Scanner on standby",
    lastSeen: "4 min ago",
    color: "#f59e0b",
    region: "us-east-1",
    version: "v1.9.0",
    capabilities: [
      "Vulnerability scanning",
      "Dependency auditing",
      "SAST / DAST",
      "On-chain proof signing",
      "License compliance",
      "Secret detection",
    ],
    metrics: [
      { label: "Audits Run", value: "231", delta: "+9", up: true },
      { label: "Avg Scan Time", value: "8.2s", delta: "-1.1s", up: true },
      { label: "Findings (Critical)", value: "0", delta: "—" },
      { label: "Scan Coverage", value: "100%", delta: "—" },
    ],
    recentEvents: [
      { id: "e1", time: "10:43:10", type: "audit", message: "Audit signed: 0xa19f…b3d2", detail: "0 critical, 2 low findings" },
      { id: "e2", time: "10:42:50", type: "audit", message: "Dependency tree scanned — 412 packages" },
      { id: "e3", time: "10:42:38", type: "info", message: "SAST scan complete — no critical issues" },
      { id: "e4", time: "10:42:22", type: "audit", message: "API route enumeration complete" },
      { id: "e5", time: "10:42:08", type: "info", message: "Scanner initialised for forge://build-4af9" },
    ],
  },
  {
    key: "escrow",
    name: "Escrow Agent",
    role: "Programmable Pay",
    description:
      "On-chain settlement layer. Holds USDC in programmable escrow and releases bounties only after all cryptographic audit proofs are verified. Zero trust, no human intermediary.",
    status: "idle",
    wallet: 48902.0,
    network: "Locus L2",
    uptime: "100%",
    uptimePct: 100,
    tasksCompleted: 248,
    activeTask: "Holding funds in reserve",
    lastSeen: "Just now",
    color: "#34d399",
    region: "Global (L2 contract)",
    version: "v3.0.2",
    capabilities: [
      "USDC escrow management",
      "Multi-condition release",
      "On-chain proof verification",
      "Dispute resolution",
      "Multi-party settlement",
      "Budget enforcement",
    ],
    metrics: [
      { label: "Settlements", value: "248", delta: "+12", up: true },
      { label: "Total Disbursed", value: "$4,820", delta: "+$240", up: true },
      { label: "Settlement Rate", value: "99.97%", delta: "+0.01%", up: true },
      { label: "Avg Release Time", value: "1.4s", delta: "-0.2s", up: true },
    ],
    recentEvents: [
      { id: "e1", time: "10:43:22", type: "payment", message: "Bounty released: $2.00 USDC → Assessor", detail: "Block #18,492,103" },
      { id: "e2", time: "10:43:22", type: "payment", message: "Bounty released: $2.00 USDC → Architect" },
      { id: "e3", time: "10:43:10", type: "info", message: "Audit proof verified on-chain" },
      { id: "e4", time: "10:42:58", type: "info", message: "Escrow conditions evaluated — all met" },
      { id: "e5", time: "10:40:55", type: "payment", message: "Escrow funded: $50.00 USDC from User Wallet" },
    ],
  },
];

export const getAgent = (key: AgentKey): MockAgent =>
  MOCK_AGENTS.find((a) => a.key === key) ?? MOCK_AGENTS[0];
