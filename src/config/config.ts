const env = (import.meta as any).env ?? {};

const truthy = (v: unknown) =>
  typeof v === "string" ? ["1", "true", "yes", "on"].includes(v.toLowerCase()) : Boolean(v);

export const config = {
  apiBaseUrl: (env.VITE_API_BASE_URL as string | undefined) ?? "",
  wsUrl: (env.VITE_WS_URL as string | undefined) ?? "",
  simulationMode: truthy(env.VITE_SIMULATION_MODE) || !env.VITE_WS_URL,
  isProduction: env.PROD === true,
  appVersion: "1.0.0-beta",
  network: "Locus L2",
  chainId: 84532,
};

export type AppConfig = typeof config;
