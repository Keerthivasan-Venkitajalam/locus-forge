import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';

export interface Agent {
  id: string;
  key: string;
  name: string;
  role: string;
  description?: string;
  wallet_address: string;
  private_key_encrypted: string;
  budget_cap_usdc: number;
  daily_limit_usdc: number;
  total_spent_usdc: number;
  status: string;
  uptime_pct: number;
  tasks_completed: number;
  last_seen?: string;
  color: string;
  region?: string;
  version?: string;
  created_at: string;
  updated_at: string;
}

export class AgentModel {
  static create(data: Omit<Agent, 'id' | 'created_at' | 'updated_at'>): Agent {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO agents (
        id, key, name, role, description, wallet_address, private_key_encrypted,
        budget_cap_usdc, daily_limit_usdc, total_spent_usdc, status, uptime_pct,
        tasks_completed, color, region, version, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id, data.key, data.name, data.role, data.description || null,
      data.wallet_address, data.private_key_encrypted,
      data.budget_cap_usdc, data.daily_limit_usdc, data.total_spent_usdc,
      data.status, data.uptime_pct, data.tasks_completed,
      data.color, data.region || null, data.version || null,
      now, now
    );

    return { ...data, id, created_at: now, updated_at: now };
  }

  static findByKey(key: string): Agent | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM agents WHERE key = ?');
    return (stmt.get(key) as Agent) || null;
  }

  static findById(id: string): Agent | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM agents WHERE id = ?');
    return (stmt.get(id) as Agent) || null;
  }

  static getAll(): Agent[] {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM agents ORDER BY created_at ASC');
    return stmt.all() as Agent[];
  }

  static update(id: string, updates: Partial<Agent>): Agent | null {
    const db = getDatabase();
    const agent = this.findById(id);
    if (!agent) return null;

    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => `${k} = ?`);
    const values = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => updates[k as keyof Agent]);

    if (fields.length === 0) return agent;

    const stmt = db.prepare(`
      UPDATE agents SET ${fields.join(', ')}, updated_at = ? WHERE id = ?
    `);

    stmt.run(...values, now, id);
    return this.findById(id);
  }

  static incrementSpent(id: string, amount: number): Agent | null {
    const db = getDatabase();
    const agent = this.findById(id);
    if (!agent) return null;

    const newSpent = agent.total_spent_usdc + amount;
    return this.update(id, { total_spent_usdc: newSpent } as Partial<Agent>);
  }

  static setStatus(id: string, status: string): Agent | null {
    return this.update(id, { status } as Partial<Agent>);
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM agents WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
