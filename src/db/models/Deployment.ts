import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';

export interface Deployment {
  id: string;
  mission_id: string;
  user_id: string;
  architect_agent_id: string;
  name: string;
  prompt: string;
  status: string;
  environment: string;
  region: string;
  url?: string;
  uptime_pct: number;
  deployed_at?: string;
  deployed_by?: string;
  monthly_cost_usdc: number;
  services?: string;
  metrics?: string;
  commit_hash?: string;
  branch?: string;
  created_at: string;
  updated_at: string;
}

export class DeploymentModel {
  static create(data: Omit<Deployment, 'id' | 'created_at' | 'updated_at'>): Deployment {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO deployments (
        id, mission_id, user_id, architect_agent_id, name, prompt, status,
        environment, region, url, uptime_pct, deployed_at, deployed_by,
        monthly_cost_usdc, services, metrics, commit_hash, branch,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      data.mission_id,
      data.user_id,
      data.architect_agent_id,
      data.name,
      data.prompt,
      data.status,
      data.environment,
      data.region,
      data.url || null,
      data.uptime_pct,
      data.deployed_at || null,
      data.deployed_by || null,
      data.monthly_cost_usdc,
      data.services || null,
      data.metrics || null,
      data.commit_hash || null,
      data.branch || null,
      now,
      now
    );

    return { ...data, id, created_at: now, updated_at: now };
  }

  static findById(id: string): Deployment | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM deployments WHERE id = ?');
    return (stmt.get(id) as Deployment) || null;
  }

  static getByMission(missionId: string): Deployment[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM deployments
      WHERE mission_id = ?
      ORDER BY created_at DESC
    `);
    return stmt.all(missionId) as Deployment[];
  }

  static getByUser(userId: string, limit = 50): Deployment[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM deployments
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(userId, limit) as Deployment[];
  }

  static getAll(limit = 100): Deployment[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM deployments
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as Deployment[];
  }

  static update(id: string, updates: Partial<Deployment>): Deployment | null {
    const db = getDatabase();
    const deployment = this.findById(id);
    if (!deployment) return null;

    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => `${k} = ?`);
    const values = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => updates[k as keyof Deployment]);

    if (fields.length === 0) return deployment;

    const stmt = db.prepare(`
      UPDATE deployments SET ${fields.join(', ')}, updated_at = ? WHERE id = ?
    `);

    stmt.run(...values, now, id);
    return this.findById(id);
  }

  static setStatus(id: string, status: string): Deployment | null {
    return this.update(id, { status } as Partial<Deployment>);
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM deployments WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
