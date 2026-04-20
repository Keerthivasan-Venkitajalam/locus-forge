export type ActivityType = "deploy" | "audit" | "payment" | "error" | "info" | "warning" | "wallet";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  agent: "architect" | "assessor" | "escrow" | "system";
  title: string;
  detail?: string;
  timestamp: string;
  meta?: Record<string, string>;
}

const t = (minsAgo: number) => {
  const d = new Date(Date.now() - minsAgo * 60000);
  return d.toISOString();
};

export const MOCK_ACTIVITY: ActivityEvent[] = [
  { id: "a1",  type: "payment",  agent: "escrow",    title: "Bounty released to Assessor",          detail: "$2.00 USDC — Block #18,492,103",    timestamp: t(2),   meta: { amount: "$2.00", block: "#18,492,103" } },
  { id: "a2",  type: "payment",  agent: "escrow",    title: "Bounty released to Architect",         detail: "$2.00 USDC — Block #18,492,103",    timestamp: t(2) },
  { id: "a3",  type: "audit",    agent: "assessor",  title: "Audit proof signed on-chain",          detail: "0xa19f…b3d2",                        timestamp: t(3) },
  { id: "a4",  type: "audit",    agent: "assessor",  title: "Security scan complete",               detail: "0 critical, 2 low findings",         timestamp: t(3) },
  { id: "a5",  type: "audit",    agent: "assessor",  title: "Dependency tree scanned",              detail: "412 packages, 0 vulnerabilities",    timestamp: t(4) },
  { id: "a6",  type: "deploy",   agent: "architect", title: "Edge deployment live",                 detail: "v0.locus.run/4af9",                  timestamp: t(5) },
  { id: "a7",  type: "info",     agent: "architect", title: "TLS certificate issued",               detail: "Let's Encrypt",                      timestamp: t(6) },
  { id: "a8",  type: "deploy",   agent: "architect", title: "First commit pushed",                  detail: "forge://build-4af9",                 timestamp: t(7) },
  { id: "a9",  type: "wallet",   agent: "escrow",    title: "Escrow funded by user",                detail: "$50.00 USDC",                        timestamp: t(7) },
  { id: "a10", type: "info",     agent: "architect", title: "PostgreSQL replica provisioned",       detail: "us-east-1",                          timestamp: t(8) },
  { id: "a11", type: "payment",  agent: "escrow",    title: "Bounty released to Assessor",          detail: "$2.00 USDC",                         timestamp: t(26) },
  { id: "a12", type: "payment",  agent: "escrow",    title: "Bounty released to Architect",         detail: "$2.00 USDC",                         timestamp: t(26) },
  { id: "a13", type: "audit",    agent: "assessor",  title: "Audit proof signed on-chain",          detail: "0x9f3a…c1e4",                        timestamp: t(27) },
  { id: "a14", type: "deploy",   agent: "architect", title: "REST API deployment live",             detail: "v0.locus.run/8b12",                  timestamp: t(32) },
  { id: "a15", type: "error",    agent: "architect", title: "Build failed — Docker config error",   detail: "forge://build-f1a4",                 timestamp: t(180) },
  { id: "a16", type: "warning",  agent: "assessor",  title: "2 low-severity findings",              detail: "forge://build-f1a4",                 timestamp: t(182) },
  { id: "a17", type: "deploy",   agent: "architect", title: "React dashboard deployment live",      detail: "staging.locus.run/c3e7",             timestamp: t(95) },
  { id: "a18", type: "wallet",   agent: "system",    title: "Daily budget 24.9% used",              detail: "$124.60 of $500.00",                 timestamp: t(120) },
];
