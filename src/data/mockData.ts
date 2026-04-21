// ── Central mock data for all pages ──────────────────────────────

export const MOCK_USER = {
  name: "Demo User",
  email: "",
  avatar: "DU",
  plan: "Demo",
  role: "Owner",
  team: "",
};

export const MOCK_STATS = {
  deploymentsToday: 0,
  deploymentsTotal: 0,
  successRate: 0,
  avgDeployTime: 0,
  totalSpent: 0,
  budgetUsed: 0,
  activeAgents: 0,
  uptime: 0,
};

export interface MockRecentBuild {
  id: string;
  name: string;
  status: "live" | "failed" | "pending";
  time: string;
  cost: number;
  env: "prod" | "staging" | "preview";
  sha: string;
}

export const MOCK_RECENT_BUILDS: MockRecentBuild[] = [];

export interface MockActivityFeedItem {
  id: number;
  type: string;
  agent: string;
  msg: string;
  time: string;
  color: string;
}

export const MOCK_ACTIVITY_FEED: MockActivityFeedItem[] = [];

export interface MockProject {
  id: string;
  name: string;
  status: "live" | "failed" | "pending";
  builds: number;
  lastBuild: string;
  lang: string;
  cost: number;
}

export const MOCK_PROJECTS: MockProject[] = [];

export interface MockAgentListItem {
  key: "architect" | "assessor" | "escrow";
  name: string;
  role: string;
  status: string;
  color: string;
  wallet: number;
  tasks: number;
  uptime: string;
  lastActive: string;
  version: string;
  description: string;
}

export const MOCK_AGENTS_LIST: MockAgentListItem[] = [];

export interface MockNotification {
  id: number;
  type: "success" | "info" | "error" | "warning";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export const MOCK_NOTIFICATIONS: MockNotification[] = [];

export interface MockPaymentHistoryItem {
  id: string;
  from: string;
  to: string;
  amount: number;
  kind: string;
  status: string;
  date: string;
  hash: string;
}

export const MOCK_PAYMENT_HISTORY: MockPaymentHistoryItem[] = [];

export const SPEND_TREND = Array.from({ length: 20 }, () => 0);
export const DEPLOY_TREND = Array.from({ length: 12 }, () => 0);
