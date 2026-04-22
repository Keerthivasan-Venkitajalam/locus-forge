import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface Mission {
  id: string;
  user_id: string;
  prompt: string;
  status: string;
  summary?: string;
  build_steps?: string[];
  assessor_findings?: string[];
  escrow_actions?: string[];
  budget_usdc?: number;
  model?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startMission = useCallback(async (prompt: string, budget?: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post<{ mission: Mission }>('/missions/create', {
        prompt,
        budget_usdc: budget,
      });
      setMissions((prev) => [response.mission, ...prev]);
      return response.mission;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start mission';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMission = useCallback(async (missionId: string) => {
    try {
      const response = await apiClient.get<{ mission: Mission }>(`/missions/${missionId}`);
      return response.mission;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch mission';
      setError(message);
      throw err;
    }
  }, []);

  return { missions, loading, error, startMission, getMission };
}
