export type ActivityType = "deploy" | "audit" | "payment" | "error" | "info" | "warning" | "wallet";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  agent: "architect" | "assessor" | "escrow" | "system";
  title: string;
  detail?: string;
  timestamp: string;
  meta?: Record<string, string>;
}

export const MOCK_ACTIVITY: ActivityEvent[] = [];
