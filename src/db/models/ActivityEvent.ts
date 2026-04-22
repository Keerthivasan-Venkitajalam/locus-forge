import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';

export interface ActivityEvent {
  id: string;
  agent_id?: string;
  mission_id?: string;
  type: string;
  title: string;
  detail?: string;
  metadata?: string;
  timestamp: string;
  created_at: string;
}

export class ActivityEventModel {
  static create(data: Omit<ActivityEvent, 'id' | 'created_at'>): ActivityEvent {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO activity_events (
        id, agent_id, mission_id, type, title, detail, metadata, timestamp, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      data.agent_id || null,
      data.mission_id || null,
      data.type,
      data.title,
      data.detail || null,
      data.metadata || null,
      data.timestamp,
      now
    );

    return { ...data, id, created_at: now };
  }

  static findById(id: string): ActivityEvent | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM activity_events WHERE id = ?');
    return (stmt.get(id) as ActivityEvent) || null;
  }

  static getByAgent(agentId: string, limit = 50): ActivityEvent[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM activity_events
      WHERE agent_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(agentId, limit) as ActivityEvent[];
  }

  static getByMission(missionId: string, limit = 50): ActivityEvent[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM activity_events
      WHERE mission_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(missionId, limit) as ActivityEvent[];
  }

  static getAll(limit = 100): ActivityEvent[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM activity_events
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(limit) as ActivityEvent[];
  }

  static getByType(type: string, limit = 50): ActivityEvent[] {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM activity_events
      WHERE type = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `);
    return stmt.all(type, limit) as ActivityEvent[];
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM activity_events WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
