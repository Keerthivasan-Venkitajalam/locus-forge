import { parseResponseBody, trimTo } from "./vercel";

declare const process: {
  env: Record<string, string | undefined>;
};

export type LocusCheckoutSession = {
  id: string;
  checkoutUrl: string;
  expiresAt?: string;
  status?: string;
  paymentTxHash?: string;
  payerAddress?: string;
  paidAt?: string;
};

export type BuildDeploymentResult = {
  deploymentId: string;
  serviceId?: string;
  status: string;
  projectId?: string;
  environmentId?: string;
  serviceUrl?: string;
};

export function getLocusApiKey(): string | undefined {
  return process.env.LOCUS_API_KEY || process.env.BUILDWITHLOCUS_API_KEY;
}

export function getCheckoutBase(): string {
  const explicit = process.env.LOCUS_CHECKOUT_API_BASE;
  const locusApiBase = process.env.LOCUS_API_BASE;

  if (explicit) {
    return explicit.replace(/\/$/, "");
  }

  if (locusApiBase) {
    return locusApiBase.replace(/\/api\/?$/, "").replace(/\/$/, "");
  }

  return "https://beta-api.paywithlocus.com";
}

export function getBuildBase(): string {
  const base =
    process.env.BUILDWITHLOCUS_API_BASE ||
    process.env.LOCUS_BUILD_API_BASE ||
    "https://beta-api.buildwithlocus.com/v1";

  return base.replace(/\/$/, "");
}

function withV1(base: string, path: string): string {
  if (/\/v1$/i.test(base)) {
    return `${base}${path}`;
  }
  return `${base}/v1${path}`;
}

function readIdField(
  payload: Record<string, unknown> | null,
  keys: string[]
): string | undefined {
  if (!payload) return undefined;
  for (const key of keys) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }
  return undefined;
}

function payloadCandidates(payload: Record<string, unknown> | null): Array<Record<string, unknown>> {
  if (!payload) return [];

  const out: Array<Record<string, unknown>> = [payload];
  const nestedKeys = ["data", "session", "checkout", "result", "payload"];

  for (const key of nestedKeys) {
    const value = payload[key];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      out.push(value as Record<string, unknown>);
    }
  }

  return out;
}

function readIdFieldDeep(
  payload: Record<string, unknown> | null,
  keys: string[]
): string | undefined {
  const candidates = payloadCandidates(payload);
  for (const candidate of candidates) {
    const value = readIdField(candidate, keys);
    if (value) return value;
  }
  return undefined;
}

export async function exchangeBuildToken(apiKey: string): Promise<string> {
  const base = getBuildBase();
  const url = withV1(base, "/auth/exchange");

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ apiKey }),
  });

  const parsed = await parseResponseBody(response);
  if (!response.ok) {
    throw new Error(
      `Build auth failed (${response.status}): ${trimTo(parsed.text || "no response")}`
    );
  }

  const token = readIdField(parsed.json, ["token", "accessToken", "jwt"]);
  if (!token) {
    throw new Error("Build auth response did not include a token");
  }

  return token;
}

async function buildRequest(
  token: string,
  path: string,
  init?: RequestInit
): Promise<{ json: Record<string, unknown> | null; text: string; response: Response }> {
  const base = getBuildBase();
  const url = withV1(base, path);

  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const parsed = await parseResponseBody(response);
  return { ...parsed, response };
}

export async function createBuildDeployment(params: {
  prompt: string;
  projectId?: string;
  environmentId?: string;
  serviceId?: string;
}): Promise<BuildDeploymentResult> {
  const apiKey = getLocusApiKey();
  if (!apiKey) {
    throw new Error("Missing LOCUS_API_KEY for Build with Locus");
  }

  const token = await exchangeBuildToken(apiKey);

  let projectId = params.projectId || process.env.BUILDWITHLOCUS_PROJECT_ID;
  let environmentId = params.environmentId || process.env.BUILDWITHLOCUS_ENVIRONMENT_ID;
  let serviceId = params.serviceId || process.env.BUILDWITHLOCUS_SERVICE_ID;

  if (!projectId) {
    const createProject = await buildRequest(token, "/projects", {
      method: "POST",
      body: JSON.stringify({
        name: `locus-forge-${Date.now().toString().slice(-6)}`,
        description: `Created by Locus Forge for prompt: ${params.prompt.slice(0, 100)}`,
      }),
    });

    if (!createProject.response.ok) {
      throw new Error(
        `Build project create failed (${createProject.response.status}): ${trimTo(createProject.text)}`
      );
    }

    projectId = readIdField(createProject.json, ["id", "projectId"]);
    if (!projectId) {
      throw new Error("Build project creation did not return project id");
    }
  }

  if (!environmentId) {
    const listEnvs = await buildRequest(token, `/projects/${projectId}/environments`, {
      method: "GET",
    });

    if (!listEnvs.response.ok) {
      throw new Error(
        `Build environment list failed (${listEnvs.response.status}): ${trimTo(listEnvs.text)}`
      );
    }

    const environmentsRaw =
      (listEnvs.json?.environments as Array<Record<string, unknown>> | undefined) ||
      (Array.isArray(listEnvs.json) ? (listEnvs.json as Array<Record<string, unknown>>) : []);

    const existing = environmentsRaw.find((item) => typeof item.id === "string" && item.id);
    if (existing && typeof existing.id === "string") {
      environmentId = existing.id;
    }
  }

  if (!environmentId) {
    const createEnv = await buildRequest(token, `/projects/${projectId}/environments`, {
      method: "POST",
      body: JSON.stringify({ name: "production", type: "production" }),
    });

    if (!createEnv.response.ok) {
      throw new Error(
        `Build environment create failed (${createEnv.response.status}): ${trimTo(createEnv.text)}`
      );
    }

    environmentId = readIdField(createEnv.json, ["id", "environmentId"]);
    if (!environmentId) {
      throw new Error("Build environment creation did not return environment id");
    }
  }

  if (!serviceId) {
    const imageUri = process.env.BUILDWITHLOCUS_IMAGE_URI || "ghcr.io/nginxinc/nginx-unprivileged:stable-alpine";

    const createService = await buildRequest(token, "/services", {
      method: "POST",
      body: JSON.stringify({
        projectId,
        environmentId,
        name: `web-${Date.now().toString().slice(-5)}`,
        source: {
          type: "image",
          imageUri,
        },
        runtime: {
          port: 8080,
          cpu: 256,
          memory: 512,
          minInstances: 1,
          maxInstances: 1,
        },
      }),
    });

    if (!createService.response.ok) {
      throw new Error(
        `Build service create failed (${createService.response.status}): ${trimTo(createService.text)}`
      );
    }

    serviceId = readIdField(createService.json, ["id", "serviceId"]);
    if (!serviceId) {
      throw new Error("Build service creation did not return service id");
    }
  }

  const deployment = await buildRequest(token, "/deployments", {
    method: "POST",
    body: JSON.stringify({ serviceId }),
  });

  if (!deployment.response.ok) {
    throw new Error(
      `Build deployment failed (${deployment.response.status}): ${trimTo(deployment.text)}`
    );
  }

  const deploymentId = readIdField(deployment.json, ["id", "deploymentId"]);
  if (!deploymentId) {
    throw new Error("Build deployment did not return deployment id");
  }

  const status =
    readIdField(deployment.json, ["status"]) ||
    "queued";

  let serviceUrl = readIdField(deployment.json, ["url", "serviceUrl"]);

  if (!serviceUrl && serviceId) {
    const service = await buildRequest(token, `/services/${serviceId}`, {
      method: "GET",
    });

    if (service.response.ok) {
      serviceUrl = readIdField(service.json, ["url", "serviceUrl"]);
    }
  }

  return {
    deploymentId,
    serviceId,
    status,
    projectId,
    environmentId,
    serviceUrl,
  };
}

export async function getBuildDeploymentStatus(params: {
  deploymentId: string;
}): Promise<Record<string, unknown>> {
  const apiKey = getLocusApiKey();
  if (!apiKey) {
    throw new Error("Missing LOCUS_API_KEY for Build with Locus");
  }

  const token = await exchangeBuildToken(apiKey);
  const detail = await buildRequest(token, `/deployments/${params.deploymentId}`, {
    method: "GET",
  });

  if (!detail.response.ok) {
    throw new Error(
      `Build deployment status failed (${detail.response.status}): ${trimTo(detail.text)}`
    );
  }

  return detail.json || {};
}

export async function createCheckoutSession(params: {
  amountUsd: number;
  description: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string | number | boolean>;
}): Promise<LocusCheckoutSession> {
  const apiKey = getLocusApiKey();
  if (!apiKey) {
    throw new Error("Missing LOCUS_API_KEY for Pay with Locus");
  }

  const base = getCheckoutBase();
  const url = `${base}/api/checkout/sessions`;

  const amount = Math.max(0.01, Number.isFinite(params.amountUsd) ? params.amountUsd : 0.01).toFixed(2);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: "USDC",
      description: params.description,
      successUrl: params.successUrl,
      cancelUrl: params.cancelUrl,
      metadata: params.metadata || {},
    }),
  });

  const parsed = await parseResponseBody(response);
  if (!response.ok) {
    throw new Error(
      `Checkout creation failed (${response.status}): ${trimTo(parsed.text || "no response")}`
    );
  }

  const id = readIdFieldDeep(parsed.json, [
    "id",
    "sessionId",
    "session_id",
    "checkoutSessionId",
  ]);
  const checkoutUrl = readIdFieldDeep(parsed.json, [
    "checkoutUrl",
    "checkout_url",
    "checkoutLink",
    "paymentUrl",
    "url",
  ]);

  if (!id || !checkoutUrl) {
    throw new Error("Checkout response did not include session id and checkout url");
  }

  return {
    id,
    checkoutUrl,
    expiresAt: readIdFieldDeep(parsed.json, ["expiresAt", "expires_at"]),
    status: readIdFieldDeep(parsed.json, ["status"]),
  };
}

export async function getCheckoutSession(sessionId: string): Promise<LocusCheckoutSession> {
  const apiKey = getLocusApiKey();
  if (!apiKey) {
    throw new Error("Missing LOCUS_API_KEY for Pay with Locus");
  }

  const base = getCheckoutBase();
  const url = `${base}/api/checkout/sessions/${encodeURIComponent(sessionId)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  const parsed = await parseResponseBody(response);
  if (!response.ok) {
    throw new Error(
      `Checkout status failed (${response.status}): ${trimTo(parsed.text || "no response")}`
    );
  }

  const id =
    readIdFieldDeep(parsed.json, ["id", "sessionId", "session_id"]) || sessionId;
  const checkoutUrl =
    readIdFieldDeep(parsed.json, ["checkoutUrl", "checkout_url", "url"]) || "";

  return {
    id,
    checkoutUrl,
    expiresAt: readIdFieldDeep(parsed.json, ["expiresAt", "expires_at"]),
    status: readIdFieldDeep(parsed.json, ["status"]),
    paymentTxHash: readIdFieldDeep(parsed.json, [
      "paymentTxHash",
      "payment_tx_hash",
      "txHash",
      "tx_hash",
    ]),
    payerAddress: readIdFieldDeep(parsed.json, ["payerAddress", "payer_address"]),
    paidAt: readIdFieldDeep(parsed.json, ["paidAt", "paid_at"]),
  };
}
