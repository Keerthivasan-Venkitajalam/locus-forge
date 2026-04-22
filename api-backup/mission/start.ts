type ReqBody = { prompt?: string };

declare const process: {
  env: Record<string, string | undefined>;
};

type MissionPlan = {
  summary: string;
  buildSteps: string[];
  assessorFindings: string[];
  escrowActions: string[];
  budgetUsd: number;
  model: string;
};

type VercelRequest = {
  method?: string;
  body?: ReqBody | string;
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
};

const DEFAULT_MODEL = process.env.AI_GATEWAY_MODEL || "openai/gpt-4.1-nano";
const GATEWAY_URL = process.env.AI_GATEWAY_URL || "https://ai-gateway.vercel.sh/v1/chat/completions";

const fallbackPlan = (prompt: string): MissionPlan => ({
  summary: `Mission planned for: ${prompt}`,
  buildSteps: [
    "Architect: Scaffold project and wire Build with Locus deployment config.",
    "Architect: Ship first deployment and publish health checks.",
  ],
  assessorFindings: [
    "Assessor: Validate dependency safety and runtime security posture.",
    "Assessor: Attach signed audit artifact for escrow decision.",
  ],
  escrowActions: [
    "Escrow: Lock commission in Pay with Locus and queue conditional payout.",
    "Escrow: Settle payout after assessor proof passes.",
  ],
  budgetUsd: 50,
  model: DEFAULT_MODEL,
});

function normalizeBody(body: VercelRequest["body"]): ReqBody {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body) as ReqBody;
    } catch {
      return {};
    }
  }
  return body;
}

function parseJsonContent(raw: string): Partial<MissionPlan> | null {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed) as Partial<MissionPlan>;
  } catch {
    const fenced = trimmed.match(/```json\s*([\s\S]*?)```/i)?.[1] || trimmed.match(/```([\s\S]*?)```/i)?.[1];
    if (!fenced) return null;

    try {
      return JSON.parse(fenced) as Partial<MissionPlan>;
    } catch {
      return null;
    }
  }
}

async function requestMissionFromGateway(prompt: string): Promise<MissionPlan> {
  const apiKey = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_AI_GATEWAY_API_KEY;

  if (!apiKey) {
    throw new Error("Missing AI gateway key. Set AI_GATEWAY_API_KEY.");
  }

  const systemPrompt =
    "You are planning a Locus Paygentic hack run. Return strict JSON only with keys: summary, buildSteps, assessorFindings, escrowActions, budgetUsd. Keep each array length 2-4. Mention Build with Locus and Pay with Locus.";

  const response = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Prompt: ${prompt}\nContext: architect builds/deploys, assessor audits, escrow settles payout with on-chain proof.`,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gateway error ${response.status}: ${errText.slice(0, 240)}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = payload.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Gateway returned empty completion");
  }

  const parsed = parseJsonContent(text);
  if (!parsed) {
    throw new Error("Model response was not valid JSON");
  }

  return {
    summary: parsed.summary || `Mission planned for: ${prompt}`,
    buildSteps: Array.isArray(parsed.buildSteps) && parsed.buildSteps.length > 0 ? parsed.buildSteps.slice(0, 4) : fallbackPlan(prompt).buildSteps,
    assessorFindings:
      Array.isArray(parsed.assessorFindings) && parsed.assessorFindings.length > 0
        ? parsed.assessorFindings.slice(0, 4)
        : fallbackPlan(prompt).assessorFindings,
    escrowActions:
      Array.isArray(parsed.escrowActions) && parsed.escrowActions.length > 0
        ? parsed.escrowActions.slice(0, 4)
        : fallbackPlan(prompt).escrowActions,
    budgetUsd: typeof parsed.budgetUsd === "number" ? parsed.budgetUsd : 50,
    model: DEFAULT_MODEL,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const body = normalizeBody(req.body);
  const prompt = body.prompt?.trim();

  if (!prompt) {
    return res.status(400).json({ success: false, error: "prompt is required" });
  }

  try {
    const mission = await requestMissionFromGateway(prompt);
    return res.status(200).json({ success: true, mission });
  } catch (error) {
    const mission = fallbackPlan(prompt);
    return res.status(200).json({
      success: true,
      mission,
      warning: (error as Error).message,
    });
  }
}
