import { getDatabase } from '../init';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  avatar_url?: string;
  plan: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export class UserModel {
  static create(name: string, email: string, password: string): User {
    const db = getDatabase();
    const id = uuidv4();
    const password_hash = bcrypt.hashSync(password, 10);
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, plan, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, name, email, password_hash, 'demo', 'owner', now, now);

    return {
      id,
      name,
      email,
      password_hash,
      plan: 'demo',
      role: 'owner',
      created_at: now,
      updated_at: now,
    };
  }

  static findByEmail(email: string): User | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return (stmt.get(email) as User) || null;
  }

  static findById(id: string): User | null {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return (stmt.get(id) as User) || null;
  }

  static verifyPassword(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }

  static getAll(): User[] {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    return stmt.all() as User[];
  }

  static update(id: string, updates: Partial<User>): User | null {
    const db = getDatabase();
    const user = this.findById(id);
    if (!user) return null;

    const now = new Date().toISOString();
    const fields = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => `${k} = ?`);
    const values = Object.keys(updates)
      .filter(k => k !== 'id' && k !== 'created_at')
      .map(k => updates[k as keyof User]);

    if (fields.length === 0) return user;

    const stmt = db.prepare(`
      UPDATE users SET ${fields.join(', ')}, updated_at = ? WHERE id = ?
    `);

    stmt.run(...values, now, id);
    return this.findById(id);
  }

  static delete(id: string): boolean {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
