import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface ActivityEvent {
  id: string;
  agent_id?: string;
  mission_id?: string;
  type: string;
  title: string;
  detail?: string;
  metadata?: any;
  timestamp: string;
}

export function useActivity() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const response = await apiClient.get<{ events: ActivityEvent[] }>('/activity/list');
        setEvents(response.events || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch activity');
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, []);

  return { events, loading, error };
}
