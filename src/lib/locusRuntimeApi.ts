import { startMissionPlan } from "@/lib/missionApi";
import type { LiveMissionPlan } from "@/store/sim";

type ApiResult<T> = {
  success: boolean;
  error?: string;
  warning?: string;
} & T;

export type LiveCheckoutSession = {
  id: string;
  checkoutUrl: string;
  expiresAt?: string;
  status?: string;
  paymentTxHash?: string;
  payerAddress?: string;
  paidAt?: string;
  prompt: string;
  amountUsd: number;
  createdAt: string;
};

export type LiveBuildDeployment = {
  deploymentId: string;
  status: string;
  serviceId?: string;
  serviceUrl?: string;
  projectId?: string;
  environmentId?: string;
  prompt: string;
  createdAt: string;
};

export type LiveRunPayload = {
  mission: LiveMissionPlan;
  checkout: LiveCheckoutSession;
  deployment: LiveBuildDeployment;
};

const STORAGE_KEYS = {
  checkouts: "locus.live.checkouts",
  deployments: "locus.live.deployments",
};

const DEMO_TRANSACTION_LIMIT_USD = 5;
const LIVE_COMMISSION_USD = 0.01;

function isPaidCheckout(status?: string): boolean {
  return (status || "").toUpperCase() === "PAID";
}

function endpoint(path: string, apiBaseUrl?: string): string {
  const base = (apiBaseUrl ?? "").replace(/\/$/, "");
  if (!base) return path;
  return `${base}${path}`;
}

async function parseJson(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Invalid JSON response: ${text.slice(0, 220)}`);
  }
}

async function postJson<T>(path: string, body: unknown, apiBaseUrl?: string): Promise<T> {
  const response = await fetch(endpoint(path, apiBaseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await parseJson(response)) as T & { error?: string; success?: boolean };
  if (!response.ok || (typeof data.success === "boolean" && !data.success)) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

async function getJson<T>(path: string, apiBaseUrl?: string): Promise<T> {
  const response = await fetch(endpoint(path, apiBaseUrl));
  const data = (await parseJson(response)) as T & { error?: string; success?: boolean };
  if (!response.ok || (typeof data.success === "boolean" && !data.success)) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

function readStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, value: T[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value.slice(0, 30)));
  } catch {
    // Storage is best-effort; runtime should continue even if browser blocks persistence.
  }
}

function upsertByKey<T extends Record<string, unknown>>(
  list: T[],
  item: T,
  key: keyof T
): T[] {
  const idx = list.findIndex((entry) => entry[key] === item[key]);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = item;
    return copy;
  }
  return [item, ...list];
}

export function getSavedCheckouts(): LiveCheckoutSession[] {
  return readStorage<LiveCheckoutSession>(STORAGE_KEYS.checkouts);
}

export function getSavedDeployments(): LiveBuildDeployment[] {
  return readStorage<LiveBuildDeployment>(STORAGE_KEYS.deployments);
}

export async function startLiveRun(prompt: string, apiBaseUrl?: string): Promise<LiveRunPayload> {
  const mission = await startMissionPlan(prompt, apiBaseUrl);

  let existingVolume = getSavedCheckouts().reduce((sum, item) => {
    if (!isPaidCheckout(item.status)) {
      return sum;
    }
    return sum + (typeof item.amountUsd === "number" ? item.amountUsd : 0);
  }, 0);
  let remainingCap = Math.max(0, DEMO_TRANSACTION_LIMIT_USD - existingVolume);

  if (remainingCap <= 0) {
    writeStorage(STORAGE_KEYS.checkouts, []);
    writeStorage(STORAGE_KEYS.deployments, []);
    existingVolume = 0;
    remainingCap = DEMO_TRANSACTION_LIMIT_USD;
  }

  const checkoutAmountUsd = Math.min(LIVE_COMMISSION_USD, remainingCap);

  const checkoutResp = await postJson<ApiResult<{ session: Omit<LiveCheckoutSession, "prompt" | "amountUsd" | "createdAt"> }>>(
    "/api/locus/checkout/create",
    {
      prompt,
      amountUsd: checkoutAmountUsd,
      description: `Locus Forge mission commission: ${prompt.slice(0, 120)}`,
    },
    apiBaseUrl
  );

  const deploymentResp = await postJson<ApiResult<{ deployment: Omit<LiveBuildDeployment, "prompt" | "createdAt"> }>>(
    "/api/locus/build/deploy",
    { prompt },
    apiBaseUrl
  );

  const checkout: LiveCheckoutSession = {
    ...checkoutResp.session,
    amountUsd: checkoutAmountUsd,
    prompt,
    createdAt: new Date().toISOString(),
  };

  const deployment: LiveBuildDeployment = {
    ...deploymentResp.deployment,
    prompt,
    createdAt: new Date().toISOString(),
  };

  writeStorage(
    STORAGE_KEYS.checkouts,
    upsertByKey(getSavedCheckouts(), checkout, "id")
  );
  writeStorage(
    STORAGE_KEYS.deployments,
    upsertByKey(getSavedDeployments(), deployment, "deploymentId")
  );

  return { mission, checkout, deployment };
}

export async function refreshCheckoutSession(
  sessionId: string,
  apiBaseUrl?: string
): Promise<LiveCheckoutSession> {
  const data = await getJson<ApiResult<{ session: LiveCheckoutSession }>>(
    `/api/locus/checkout/session?sessionId=${encodeURIComponent(sessionId)}`,
    apiBaseUrl
  );

  const existing = getSavedCheckouts().find((item) => item.id === sessionId);
  const merged: LiveCheckoutSession = {
    ...existing,
    ...(data.session as LiveCheckoutSession),
    id: sessionId,
    prompt: existing?.prompt || "Locus mission",
    amountUsd: typeof existing?.amountUsd === "number"
      ? Math.min(existing.amountUsd, DEMO_TRANSACTION_LIMIT_USD)
      : LIVE_COMMISSION_USD,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  writeStorage(
    STORAGE_KEYS.checkouts,
    upsertByKey(getSavedCheckouts(), merged, "id")
  );

  return merged;
}

export async function refreshBuildDeployment(
  deploymentId: string,
  apiBaseUrl?: string
): Promise<LiveBuildDeployment> {
  const data = await getJson<ApiResult<{ deployment: Record<string, unknown> }>>(
    `/api/locus/build/deployment?deploymentId=${encodeURIComponent(deploymentId)}`,
    apiBaseUrl
  );

  const existing = getSavedDeployments().find((item) => item.deploymentId === deploymentId);

  const merged: LiveBuildDeployment = {
    deploymentId,
    status: String(data.deployment.status || existing?.status || "queued"),
    serviceId: typeof data.deployment.serviceId === "string" ? data.deployment.serviceId : existing?.serviceId,
    serviceUrl:
      (typeof data.deployment.url === "string" && data.deployment.url) ||
      (typeof data.deployment.serviceUrl === "string" && data.deployment.serviceUrl) ||
      existing?.serviceUrl,
    projectId: typeof data.deployment.projectId === "string" ? data.deployment.projectId : existing?.projectId,
    environmentId:
      typeof data.deployment.environmentId === "string"
        ? data.deployment.environmentId
        : existing?.environmentId,
    prompt: existing?.prompt || "Locus mission",
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  writeStorage(
    STORAGE_KEYS.deployments,
    upsertByKey(getSavedDeployments(), merged, "deploymentId")
  );

  return merged;
}
