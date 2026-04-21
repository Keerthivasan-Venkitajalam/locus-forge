import { createBuildDeployment } from "../../_lib/locus";
import { normalizeBody, type VercelRequest, type VercelResponse } from "../../_lib/vercel";

type ReqBody = {
  prompt?: string;
  projectId?: string;
  environmentId?: string;
  serviceId?: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  const body = normalizeBody<ReqBody>(req.body);
  const prompt = (body.prompt || "Locus Forge deployment").trim();

  try {
    const deployment = await createBuildDeployment({
      prompt,
      projectId: body.projectId?.trim(),
      environmentId: body.environmentId?.trim(),
      serviceId: body.serviceId?.trim(),
    });

    return res.status(200).json({
      success: true,
      deployment,
    });
  } catch (error) {
    return res.status(502).json({
      success: false,
      error: (error as Error).message,
    });
  }
}
