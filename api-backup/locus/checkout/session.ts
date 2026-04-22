import { getCheckoutSession } from "../../_lib/locus";
import {
  getQueryParam,
  normalizeBody,
  type VercelRequest,
  type VercelResponse,
} from "../../_lib/vercel";

type ReqBody = {
  sessionId?: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const body = normalizeBody<ReqBody>(req.body);
  const sessionId =
    getQueryParam(req.query, "sessionId") ||
    body.sessionId;

  if (!sessionId?.trim()) {
    return res.status(400).json({ success: false, error: "sessionId is required" });
  }

  try {
    const session = await getCheckoutSession(sessionId.trim());
    return res.status(200).json({ success: true, session });
  } catch (error) {
    return res.status(502).json({
      success: false,
      error: (error as Error).message,
    });
  }
}
