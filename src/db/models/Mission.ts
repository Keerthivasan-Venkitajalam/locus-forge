import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';

export interface Mission {
  id: string;
  user_id: string;
  prompt: string;
  status: string;
  summary?: string;
  build_steps?: string;
  assessor_findings?: string;
  escrow_actions?: string;
  budget_usdc?: number;
  model?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export class MissionModel {
  static create(userId: string, prompt: string, budget?: number): Mission {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO missions (
        id, user_id, prompt, status, budget_usdc, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, userId, prompt, 'planning', budget || null, now, now);

    return {
      id,
      user_id: userId,
      prompt,
      status: 'planning',
      budget_usdc: budget,
      created_at: now,
      updated_at: now,
    };
  }

  static findById(id: string): Mission | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM missions WHERE id = ?');
    return (stmt.get(id) as Mission) || null;
  }

  static getByUser(userId: string, limit = 50): Mission[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM missions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(userId, limit) as Mission[];
  }

  static getAll(limit = 100): Mission[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM missions
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as Mission[];
  }

  static update(id: string, updates: Partial<Mission>): Mission | null {
    const db = getDatabase();
    const mission = this.findById(id);
    if (!mission) return null;

    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => `${k} = ?`);
    const values = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => updates[k as keyof Mission]);

    if (fields.length === 0) return mission;

    const stmt = db.prepare(`
      UPDATE missions SET ${fields.join(', ')}, updated_at = ? WHERE id = ?
    `);

    stmt.run(...values, now, id);
    return this.findById(id);
  }

  static setStatus(id: string, status: string): Mission | null {
    return this.update(id, { status } as Partial<Mission>);
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM missions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
