import type { LiveMissionPlan } from "@/store/sim";

interface StartMissionResponse {
  success: boolean;
  mission?: LiveMissionPlan;
  error?: string;
}

export async function startMissionPlan(
  prompt: string,
  apiBaseUrl?: string
): Promise<LiveMissionPlan> {
  const base = (apiBaseUrl ?? "").replace(/\/$/, "");
  const endpoint = `${base}/api/mission/start`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  const data = (await response.json()) as StartMissionResponse;

  if (!response.ok || !data.success || !data.mission) {
    throw new Error(data.error || "Failed to create mission plan");
  }

  return data.mission;
}
