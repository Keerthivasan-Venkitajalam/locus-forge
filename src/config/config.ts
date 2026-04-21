const env = (import.meta as any).env ?? {};
const simulationModeEnv = env.VITE_SIMULATION_MODE as string | undefined;

const truthy = (v: unknown) =>
  typeof v === "string" ? ["1", "true", "yes", "on"].includes(v.toLowerCase()) : Boolean(v);

export const config = {
  apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined) ?? "",
  wsUrl: (env.VITE_WS_URL as string | undefined) ?? "",
  aiModel: (env.VITE_AI_MODEL as string | undefined) ?? "openai/gpt-4.1-nano",
  simulationMode:
    simulationModeEnv === undefined
      ? !env.VITE_API_BASE_URL
      : truthy(simulationModeEnv),
  isProduction: env.PROD === true,
  appVersion: "1.0.0-beta",
  network: "Locus L2",
  chainId: 84532,
};

export type AppConfig = typeof config;
