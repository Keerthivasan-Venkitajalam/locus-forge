import { createCheckoutSession } from "../../_lib/locus";
import {
  getRequestOrigin,
  normalizeBody,
  type VercelRequest,
  type VercelResponse,
} from "../../_lib/vercel";

type ReqBody = {
  prompt?: string;
  amountUsd?: number;
  description?: string;
  successUrl?: string;
  cancelUrl?: string;
  metadata?: Record<string, string | number | boolean>;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const body = normalizeBody<ReqBody>(req.body);
  const origin = getRequestOrigin(req);

  const prompt = (body.prompt || "Locus Forge mission").trim();
  const amountUsd = typeof body.amountUsd === "number" ? body.amountUsd : 0.01;
  const description =
    body.description?.trim() ||
    `Locus Forge commission for: ${prompt.slice(0, 96)}`;
  const successUrl = body.successUrl?.trim() || `${origin}/console`;
  const cancelUrl = body.cancelUrl?.trim() || `${origin}/console`;

  try {
    const session = await createCheckoutSession({
      amountUsd,
      description,
      successUrl,
      cancelUrl,
      metadata: {
        source: "locus-forge",
        prompt: prompt.slice(0, 180),
        ...(body.metadata || {}),
      },
    });

    return res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    return res.status(502).json({
      success: false,
      error: (error as Error).message,
    });
  }
}
