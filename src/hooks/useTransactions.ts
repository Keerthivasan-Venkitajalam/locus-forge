import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

export interface Transaction {
  id: string;
  from_agent_id?: string;
  to_agent_id?: string;
  to_address?: string;
  amount_usdc: number;
  tx_hash: string;
  full_hash: string;
  timestamp: string;
  status: 'pending' | 'confirmed' | 'failed';
  kind: string;
  block_number?: number;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await apiClient.get<{ transactions: Transaction[] }>('/transactions/list');
        setTransactions(response.transactions || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  return { transactions, loading, error };
}
