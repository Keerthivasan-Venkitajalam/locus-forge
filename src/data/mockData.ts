// ── Central mock data for all pages ──────────────────────────────

export const MOCK_USER = {
  name: "Alex Morgan",
  email: "alex@locusforge.dev",
  avatar: "AM",
  plan: "Pro",
  role: "Owner",
  team: "Locus Labs",
};

export const MOCK_STATS = {
  deploymentsToday: 12,
  deploymentsTotal: 248,
  successRate: 98.4,
  avgDeployTime: 11.4,
  totalSpent: 124.6,
  budgetUsed: 24.9,
  activeAgents: 0,
  uptime: 99.97,
};

export const MOCK_RECENT_BUILDS = [
  { id: "b-001", name: "saas-starter-4af9", status: "live",    time: "2m ago",   cost: 3.20,  env: "prod",    sha: "4af9c21" },
  { id: "b-002", name: "rest-api-8b12",    status: "live",    time: "32m ago",  cost: 2.85,  env: "prod",    sha: "8b12e44" },
  { id: "b-003", name: "dashboard-c3e7",   status: "live",    time: "1h ago",   cost: 1.90,  env: "staging", sha: "c3e7a99" },
  { id: "b-004", name: "micro-f1a4",       status: "failed",  time: "3h ago",   cost: 0.40,  env: "preview", sha: "f1a4d02" },
  { id: "b-005", name: "worker-e9a2",      status: "live",    time: "5h ago",   cost: 1.60,  env: "prod",    sha: "e9a2f31" },
  { id: "b-006", name: "auth-service-7d3", status: "live",    time: "8h ago",   cost: 2.10,  env: "prod",    sha: "7d3b8c0" },
];

export const MOCK_ACTIVITY_FEED = [
  { id: 1, type: "deploy",   agent: "Architect", msg: "Deployment live at v0.locus.run/4af9",     time: "2m ago",   color: "#38bdf8" },
  { id: 2, type: "payment",  agent: "Escrow",    msg: "$2.00 USDC bounty released to Assessor",    time: "3m ago",   color: "#34d399" },
  { id: 3, type: "audit",    agent: "Assessor",  msg: "Audit proof signed — 0 critical findings",  time: "4m ago",   color: "#fbbf24" },
  { id: 4, type: "payment",  agent: "Escrow",    msg: "$50.00 USDC escrow funded from user wallet", time: "7m ago",   color: "#34d399" },
  { id: 5, type: "deploy",   agent: "Architect", msg: "TLS certificate issued via Let's Encrypt",  time: "8m ago",   color: "#38bdf8" },
  { id: 6, type: "audit",    agent: "Assessor",  msg: "412 packages scanned, 0 vulnerabilities",   time: "32m ago",  color: "#fbbf24" },
  { id: 7, type: "deploy",   agent: "Architect", msg: "REST API live at v0.locus.run/8b12",        time: "32m ago",  color: "#38bdf8" },
  { id: 8, type: "error",    agent: "Architect", msg: "Build failed — Docker config error (f1a4)", time: "3h ago",   color: "#ef4444" },
  { id: 9, type: "payment",  agent: "Escrow",    msg: "Settlement confirmed in block #18,492,103", time: "5h ago",   color: "#34d399" },
  { id: 10, type: "deploy",  agent: "Architect", msg: "Worker service deployed to us-east-1",      time: "5h ago",   color: "#38bdf8" },
];

export const MOCK_PROJECTS = [
  { id: "p-001", name: "SaaS Starter Kit",      status: "live",    builds: 12, lastBuild: "2m ago",  lang: "Next.js",  cost: 18.40 },
  { id: "p-002", name: "REST API Service",       status: "live",    builds: 8,  lastBuild: "32m ago", lang: "FastAPI",  cost: 12.20 },
  { id: "p-003", name: "Analytics Dashboard",    status: "live",    builds: 5,  lastBuild: "1h ago",  lang: "React",    cost: 9.80  },
  { id: "p-004", name: "Auth Microservice",      status: "live",    builds: 6,  lastBuild: "8h ago",  lang: "Node.js",  cost: 14.60 },
  { id: "p-005", name: "Docker Worker",          status: "failed",  builds: 3,  lastBuild: "3h ago",  lang: "Python",   cost: 1.20  },
  { id: "p-006", name: "E-commerce Backend",     status: "pending", builds: 0,  lastBuild: "—",       lang: "Django",   cost: 0     },
];

export const MOCK_AGENTS_LIST = [
  {
    key: "architect",
    name: "Architect Agent",
    role: "Build & Deploy",
    status: "idle",
    color: "#38bdf8",
    wallet: 1284.50,
    tasks: 248,
    uptime: "99.97%",
    lastActive: "2m ago",
    version: "v2.4.1",
    description: "Parses prompts, generates production-grade code, provisions cloud infrastructure, and ships deployments in under 15 seconds.",
  },
  {
    key: "assessor",
    name: "Assessor Agent",
    role: "Security & Audit",
    status: "idle",
    color: "#fbbf24",
    wallet: 612.18,
    tasks: 231,
    uptime: "99.91%",
    lastActive: "4m ago",
    version: "v1.9.0",
    description: "Runs SAST/DAST scans on every deployment, audits 100% of dependencies, signs tamper-proof proofs on-chain.",
  },
  {
    key: "escrow",
    name: "Escrow Agent",
    role: "Programmable Pay",
    status: "idle",
    color: "#34d399",
    wallet: 48902.00,
    tasks: 248,
    uptime: "100%",
    lastActive: "Just now",
    version: "v3.0.2",
    description: "Holds USDC in programmable escrow. Releases bounties only after all cryptographic audit proofs are verified on-chain.",
  },
];

export const MOCK_NOTIFICATIONS = [
  { id: 1, type: "success", title: "Deployment successful",       body: "saas-starter-4af9 is live at v0.locus.run/4af9",     time: "2m ago",  read: false },
  { id: 2, type: "info",    title: "Audit complete",              body: "Security scan passed — 0 critical findings",           time: "4m ago",  read: false },
  { id: 3, type: "success", title: "Payment released",            body: "$4.00 USDC bounties settled in block #18,492,103",    time: "4m ago",  read: false },
  { id: 4, type: "error",   title: "Build failed",                body: "micro-f1a4 Docker config error on line 14",            time: "3h ago",  read: true  },
  { id: 5, type: "warning", title: "Budget 25% used",             body: "Daily limit: $124.60 of $500.00 spent",               time: "5h ago",  read: true  },
  { id: 6, type: "info",    title: "Agent v2.4.1 available",     body: "Architect Agent update available — new CI/CD support", time: "1d ago",  read: true  },
  { id: 7, type: "success", title: "REST API live",               body: "rest-api-8b12 deployed to eu-west-1",                 time: "1d ago",  read: true  },
];

export const MOCK_PAYMENT_HISTORY = [
  { id: "tx-001", from: "User Wallet",     to: "Architect Agent",  amount: 50.00, kind: "Deployment", status: "confirmed", date: "Today 10:42",    hash: "0x4af9…c21b" },
  { id: "tx-002", from: "Escrow Agent",    to: "Assessor Agent",   amount:  2.00, kind: "Bounty",     status: "confirmed", date: "Today 10:43",    hash: "0x8b12…e44a" },
  { id: "tx-003", from: "Escrow Agent",    to: "Architect Agent",  amount:  2.00, kind: "Bounty",     status: "confirmed", date: "Today 10:43",    hash: "0xc3e7…a99f" },
  { id: "tx-004", from: "Architect Agent", to: "Infra Provider",   amount:  1.40, kind: "Infra",      status: "confirmed", date: "Today 10:41",    hash: "0xf1a4…d02c" },
  { id: "tx-005", from: "Assessor Agent",  to: "Infra Provider",   amount:  0.30, kind: "Scan",       status: "confirmed", date: "Today 10:42",    hash: "0xe9a2…f31d" },
  { id: "tx-006", from: "User Wallet",     to: "Architect Agent",  amount: 50.00, kind: "Deployment", status: "confirmed", date: "Today 09:15",    hash: "0x7d3b…8c01" },
  { id: "tx-007", from: "Escrow Agent",    to: "User Wallet",       amount:  5.00, kind: "Refund",     status: "confirmed", date: "Yesterday",      hash: "0xa19f…b3d2" },
  { id: "tx-008", from: "User Wallet",     to: "Escrow Agent",      amount: 75.00, kind: "Stake",      status: "pending",   date: "Yesterday",      hash: "0x5e0d…7f1a" },
];

export const SPEND_TREND = [18,24,31,28,42,38,55,49,67,61,78,72,89,84,98,91,108,102,115,124];
export const DEPLOY_TREND = [3,5,4,7,6,9,8,11,10,14,12,16];
