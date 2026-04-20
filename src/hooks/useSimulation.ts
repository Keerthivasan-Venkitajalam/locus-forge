import { useStore } from "@/store/sim";

export function useSimulation() {
  const { running, completed, prompt, agents, flows, start, reset, dismissComplete } = useStore();
  return { running, completed, prompt, agents, flows, start, reset, dismissComplete };
}
