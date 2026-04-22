import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface Deployment {
  id: string;
  mission_id: string;
  name: string;
  prompt: string;
  status: 'provisioning' | 'deploying' | 'live' | 'failed';
  environment: string;
  region: string;
  url?: string;
  uptime_pct: number;
  deployed_at?: string;
  monthly_cost_usdc: number;
  services?: any[];
  metrics?: any[];
}

export function useDeployments() {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDeployments = async () => {
      try {
        const response = await apiClient.get<{ deployments: Deployment[] }>('/deployments/list');
        setDeployments(response.deployments || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch deployments');
      } finally {
        setLoading(false);
      }
    };

    fetchDeployments();
  }, []);

  return { deployments, loading, error };
}
