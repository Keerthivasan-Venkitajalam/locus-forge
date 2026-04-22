import { useState, useCallback } from 'react';
import { AgentOrchestrator } from '@/lib/agentOrchestrator';
import { useStore } from '@/store/sim';
import { useSettingsStore } from '@/store/settingsStore';

export function useRealAgents() {
  const [orchestrator, setOrchestrator] = useState<AgentOrchestrator | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);

  const startRealAgents = useCallback(async (prompt: string) => {
    setIsRunning(true);
    useStore.getState().running = true;

    const orch = new AgentOrchestrator({
      prompt,
      apiBaseUrl,
      onComplete: () => {
        setIsRunning(false);
        setOrchestrator(null);
        useStore.getState().running = false;
        useStore.getState().completed = true;
      },
      onError: (error) => {
        console.error('[Real Agents] Error:', error);
        setIsRunning(false);
        setOrchestrator(null);
        useStore.getState().running = false;
      },
    });

    setOrchestrator(orch);

    try {
      await orch.start();
    } catch (error) {
      console.error('[Real Agents] Failed to start:', error);
      setIsRunning(false);
      setOrchestrator(null);
      useStore.getState().running = false;
      throw error;
    }
  }, [apiBaseUrl]);

  const stopRealAgents = useCallback(() => {
    if (orchestrator) {
      orchestrator.abort();
      setOrchestrator(null);
    }
    setIsRunning(false);
    useStore.getState().running = false;
  }, [orchestrator]);

  return {
    startRealAgents,
    stopRealAgents,
    isRunning,
  };
}
