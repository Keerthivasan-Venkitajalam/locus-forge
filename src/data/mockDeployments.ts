export type DeployStatus = "live" | "deploying" | "failed" | "stopped" | "provisioning";

export interface MockDeployment {
  id: string;
  name: string;
  prompt: string;
  status: DeployStatus;
  environment: "production" | "staging" | "preview";
  region: string;
  url: string;
  uptime: string;
  uptimePct: number;
  deployedAt: string;
  deployedBy: string;
  monthlyCost: number;
  services: {
    key: string;
    label: string;
    status: DeployStatus;
    progress: number;
  }[];
  metrics: { label: string; value: string }[];
  commitHash: string;
  branch: string;
}

export const MOCK_DEPLOYMENTS: MockDeployment[] = [
  {
    id: "dep-4af9",
    name: "forge-saas-4af9",
    prompt: "Deploy a Next.js SaaS starter with Stripe billing and auth",
    status: "live",
    environment: "production",
    region: "us-east-1",
    url: "v0.locus.run/4af9",
    uptime: "99.98%",
    uptimePct: 99.98,
    deployedAt: new Date(Date.now() - 7 * 60000).toISOString(),
    deployedBy: "Architect Agent",
    monthlyCost: 12.40,
    commitHash: "4af9c21",
    branch: "main",
    services: [
      { key: "backend", label: "API Service", status: "live", progress: 100 },
      { key: "database", label: "PostgreSQL DB", status: "live", progress: 100 },
      { key: "domain", label: "TLS / CDN Edge", status: "live", progress: 100 },
    ],
    metrics: [
      { label: "Requests / min", value: "284" },
      { label: "P95 Latency", value: "42ms" },
      { label: "Error Rate", value: "0.01%" },
      { label: "Memory", value: "312MB" },
    ],
  },
  {
    id: "dep-8b12",
    name: "forge-api-8b12",
    prompt: "Build a REST API with PostgreSQL and Redis caching",
    status: "live",
    environment: "production",
    region: "eu-west-1",
    url: "v0.locus.run/8b12",
    uptime: "100%",
    uptimePct: 100,
    deployedAt: new Date(Date.now() - 32 * 60000).toISOString(),
    deployedBy: "Architect Agent",
    monthlyCost: 9.80,
    commitHash: "8b12e44",
    branch: "main",
    services: [
      { key: "backend", label: "FastAPI Service", status: "live", progress: 100 },
      { key: "database", label: "PostgreSQL DB", status: "live", progress: 100 },
      { key: "cache", label: "Redis Cache", status: "live", progress: 100 },
    ],
    metrics: [
      { label: "Requests / min", value: "128" },
      { label: "P95 Latency", value: "28ms" },
      { label: "Error Rate", value: "0.00%" },
      { label: "Memory", value: "196MB" },
    ],
  },
  {
    id: "dep-c3e7",
    name: "forge-dash-c3e7",
    prompt: "Create a React dashboard with real-time WebSocket data",
    status: "live",
    environment: "staging",
    region: "us-west-2",
    url: "staging.locus.run/c3e7",
    uptime: "99.82%",
    uptimePct: 99.82,
    deployedAt: new Date(Date.now() - 95 * 60000).toISOString(),
    deployedBy: "Architect Agent",
    monthlyCost: 7.20,
    commitHash: "c3e7a99",
    branch: "staging",
    services: [
      { key: "frontend", label: "React App", status: "live", progress: 100 },
      { key: "ws", label: "WebSocket Server", status: "live", progress: 100 },
      { key: "domain", label: "TLS / CDN Edge", status: "live", progress: 100 },
    ],
    metrics: [
      { label: "Active Connections", value: "14" },
      { label: "P95 Latency", value: "18ms" },
      { label: "Error Rate", value: "0.12%" },
      { label: "Memory", value: "128MB" },
    ],
  },
  {
    id: "dep-f1a4",
    name: "forge-micro-f1a4",
    prompt: "Set up a Python FastAPI microservice with Docker",
    status: "failed",
    environment: "preview",
    region: "us-east-1",
    url: "preview.locus.run/f1a4",
    uptime: "0%",
    uptimePct: 0,
    deployedAt: new Date(Date.now() - 180 * 60000).toISOString(),
    deployedBy: "Architect Agent",
    monthlyCost: 0,
    commitHash: "f1a4d02",
    branch: "feature/docker-fix",
    services: [
      { key: "backend", label: "FastAPI Service", status: "failed", progress: 62 },
      { key: "database", label: "PostgreSQL DB", status: "live", progress: 100 },
      { key: "domain", label: "TLS / CDN Edge", status: "stopped", progress: 0 },
    ],
    metrics: [
      { label: "Requests / min", value: "—" },
      { label: "P95 Latency", value: "—" },
      { label: "Error Rate", value: "100%" },
      { label: "Memory", value: "—" },
    ],
  },
];
