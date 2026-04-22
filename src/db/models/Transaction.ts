import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';

export interface Transaction {
  id: string;
  from_agent_id?: string;
  to_agent_id?: string;
  to_address?: string;
  amount_usdc: number;
  currency: string;
  tx_hash: string;
  full_hash?: string;
  timestamp: string;
  status: string;
  kind: string;
  block_number?: number;
  gas_used?: number;
  created_at: string;
  updated_at: string;
}

export class TransactionModel {
  static create(data: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>): Transaction {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO transactions (
        id, from_agent_id, to_agent_id, to_address, amount_usdc, currency,
        tx_hash, full_hash, timestamp, status, kind, block_number, gas_used,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      data.from_agent_id || null,
      data.to_agent_id || null,
      data.to_address || null,
      data.amount_usdc,
      data.currency,
      data.tx_hash,
      data.full_hash || null,
      data.timestamp,
      data.status,
      data.kind,
      data.block_number || null,
      data.gas_used || null,
      now,
      now
    );

    return { ...data, id, created_at: now, updated_at: now };
  }

  static findById(id: string): Transaction | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM transactions WHERE id = ?');
    return (stmt.get(id) as Transaction) || null;
  }

  static findByHash(tx_hash: string): Transaction | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM transactions WHERE tx_hash = ?');
    return (stmt.get(tx_hash) as Transaction) || null;
  }

  static getByAgent(agentId: string, limit = 50): Transaction[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM transactions
      WHERE from_agent_id = ? OR to_agent_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(agentId, agentId, limit) as Transaction[];
  }

  static getAll(limit = 100): Transaction[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM transactions
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(limit) as Transaction[];
  }

  static getByKind(kind: string, limit = 50): Transaction[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM transactions
      WHERE kind = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(kind, limit) as Transaction[];
  }

  static update(id: string, updates: Partial<Transaction>): Transaction | null {
    const db = getDatabase();
    const tx = this.findById(id);
    if (!tx) return null;

    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => `${k} = ?`);
    const values = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => updates[k as keyof Transaction]);

    if (fields.length === 0) return tx;

    const stmt = db.prepare(`
      UPDATE transactions SET ${fields.join(', ')}, updated_at = ? WHERE id = ?
    `);

    stmt.run(...values, now, id);
    return this.findById(id);
  }

  static updateStatus(id: string, status: string): Transaction | null {
    return this.update(id, { status } as Partial<Transaction>);
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM transactions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
