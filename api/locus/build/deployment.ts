import { getBuildDeploymentStatus } from "../../_lib/locus";
import {
  getQueryParam,
  normalizeBody,
  type VercelRequest,
  type VercelResponse,
} from "../../_lib/vercel";

type ReqBody = {
  deploymentId?: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const body = normalizeBody<ReqBody>(req.body);
  const deploymentId = getQueryParam(req.query, "deploymentId") || body.deploymentId;

  if (!deploymentId?.trim()) {
    return res.status(400).json({ success: false, error: "deploymentId is required" });
  }

  try {
    const detail = await getBuildDeploymentStatus({
      deploymentId: deploymentId.trim(),
    });

    return res.status(200).json({
      success: true,
      deployment: detail,
    });
  } catch (error) {
    return res.status(502).json({
      success: false,
      error: (error as Error).message,
    });
  }
}
