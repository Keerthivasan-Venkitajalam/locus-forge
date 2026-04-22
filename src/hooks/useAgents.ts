import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface Agent {
  id: string;
  key: string;
  name: string;
  role: string;
  wallet_address: string;
  budget_cap_usdc: number;
  total_spent_usdc: number;
  status: string;
  uptime_pct: number;
  tasks_completed: number;
  color: string;
}

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await apiClient.get<{ agents: Agent[] }>('/agents/list');
        setAgents(response.agents || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch agents');
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  return { agents, loading, error };
}
