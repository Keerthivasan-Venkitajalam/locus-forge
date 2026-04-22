import { useState, useCallback } from 'react';
import { AgentOrchestrator } from '@/lib/agentOrchestrator';
import { useStore } from '@/store/sim';
import { useSettingsStore } from '@/store/settingsStore';

export function useRealAgents() {
  const [orchestrator, setOrchestrator] = useState<AgentOrchestrator | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);
  const addLog = useStore((s) => s.logs);

  const startRealAgents = useCallback(async (prompt: string) => {
    setIsRunning(true);

    const orch = new AgentOrchestrator({
      prompt,
      apiBaseUrl,
      onLog: (agent, message, tone = 'muted') => {
        // Add log to store
        const store = useStore.getState();
        const time = new Date().toLocaleTimeString('en-US', { 
          hour12: false, 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });
        
        store.logs.push({
          id: Date.now() + Math.random(),
          time,
          agent: agent as any,
          message,
          tone: tone as any,
        });
      },
      onProgress: (progress) => {
        console.log('[Real Agents] Progress:', progress);
      },
      onComplete: () => {
        setIsRunning(false);
        setOrchestrator(null);
      },
      onError: (error) => {
        console.error('[Real Agents] Error:', error);
        setIsRunning(false);
        setOrchestrator(null);
      },
    });

    setOrchestrator(orch);

    try {
      await orch.start();
    } catch (error) {
      console.error('[Real Agents] Failed to start:', error);
      setIsRunning(false);
      setOrchestrator(null);
      throw error;
    }
  }, [apiBaseUrl]);

  const stopRealAgents = useCallback(() => {
    if (orchestrator) {
      orchestrator.abort();
      setOrchestrator(null);
    }
    setIsRunning(false);
  }, [orchestrator]);

  return {
    startRealAgents,
    stopRealAgents,
    isRunning,
  };
}
