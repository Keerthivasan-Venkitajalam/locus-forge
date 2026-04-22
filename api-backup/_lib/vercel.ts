export type VercelRequest = {
  method?: string;
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
};

export type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

export function normalizeBody<T>(body: unknown): T {
  if (typeof body === "string") {
    try {
      return JSON.parse(body) as T;
    } catch {
      return {} as T;
    }
  }

  if (body && typeof body === "object") {
    return body as T;
  }

  return {} as T;
}

export function getQueryParam(
  query: VercelRequest["query"],
  key: string
): string | undefined {
  const value = query?.[key];
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export function getHeader(
  headers: VercelRequest["headers"],
  key: string
): string | undefined {
  if (!headers) return undefined;

  const direct = headers[key];
  if (typeof direct === "string") return direct;
  if (Array.isArray(direct) && direct.length > 0) return direct[0];

  const lowered = Object.keys(headers).find((k) => k.toLowerCase() === key.toLowerCase());
  if (!lowered) return undefined;

  const value = headers[lowered];
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.length > 0) return value[0];
  return undefined;
}

export function getRequestOrigin(req: VercelRequest): string {
  const protoHeader = getHeader(req.headers, "x-forwarded-proto");
  const proto = protoHeader?.split(",")[0]?.trim() || "https";

  const host =
    getHeader(req.headers, "x-forwarded-host") ||
    getHeader(req.headers, "host") ||
    "localhost:3000";

  return `${proto}://${host}`;
}

export async function parseResponseBody(response: Response): Promise<{
  json: Record<string, unknown> | null;
  text: string;
}> {
  const text = await response.text();

  if (!text) {
    return { json: null, text: "" };
  }

  try {
    const json = JSON.parse(text) as Record<string, unknown>;
    return { json, text };
  } catch {
    return { json: null, text };
  }
}

export function trimTo(value: string, max = 260): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
}
