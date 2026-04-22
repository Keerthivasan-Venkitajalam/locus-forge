import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../locus-forge.db');

export function initializeDatabase() {
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_url TEXT,
      plan TEXT DEFAULT 'demo',
      role TEXT DEFAULT 'owner',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      description TEXT,
      wallet_address TEXT NOT NULL,
      private_key_encrypted TEXT NOT NULL,
      budget_cap_usdc REAL NOT NULL,
      daily_limit_usdc REAL NOT NULL,
      total_spent_usdc REAL DEFAULT 0,
      status TEXT DEFAULT 'idle',
      uptime_pct REAL DEFAULT 0,
      tasks_completed INTEGER DEFAULT 0,
      last_seen DATETIME,
      color TEXT NOT NULL,
      region TEXT,
      version TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS missions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      prompt TEXT NOT NULL,
      status TEXT DEFAULT 'planning',
      summary TEXT,
      build_steps TEXT,
      assessor_findings TEXT,
      escrow_actions TEXT,
      budget_usdc REAL,
      model TEXT,
      started_at DATETIME,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS deployments (
      id TEXT PRIMARY KEY,
      mission_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      architect_agent_id TEXT NOT NULL,
      name TEXT NOT NULL,
      prompt TEXT NOT NULL,
      status TEXT DEFAULT 'provisioning',
      environment TEXT DEFAULT 'production',
      region TEXT NOT NULL,
      url TEXT,
      uptime_pct REAL DEFAULT 0,
      deployed_at DATETIME,
      deployed_by TEXT,
      monthly_cost_usdc REAL DEFAULT 0,
      services TEXT,
      metrics TEXT,
      commit_hash TEXT,
      branch TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (mission_id) REFERENCES missions(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (architect_agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      from_agent_id TEXT,
      to_agent_id TEXT,
      to_address TEXT,
      amount_usdc REAL NOT NULL,
      currency TEXT DEFAULT 'USDC',
      tx_hash TEXT UNIQUE NOT NULL,
      full_hash TEXT,
      timestamp DATETIME NOT NULL,
      status TEXT DEFAULT 'pending',
      kind TEXT NOT NULL,
      block_number INTEGER,
      gas_used INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (from_agent_id) REFERENCES agents(id),
      FOREIGN KEY (to_agent_id) REFERENCES agents(id)
    );

    CREATE TABLE IF NOT EXISTS activity_events (
      id TEXT PRIMARY KEY,
      agent_id TEXT,
      mission_id TEXT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT,
      metadata TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id),
      FOREIGN KEY (mission_id) REFERENCES missions(id)
    );

    CREATE TABLE IF NOT EXISTS agent_tasks (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      mission_id TEXT NOT NULL,
      task_type TEXT NOT NULL,
      status TEXT DEFAULT 'queued',
      input TEXT,
      output TEXT,
      error_message TEXT,
      started_at DATETIME,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id),
      FOREIGN KEY (mission_id) REFERENCES missions(id)
    );

    CREATE TABLE IF NOT EXISTS agent_events (
      id TEXT PRIMARY KEY,
      agent_id TEXT NOT NULL,
      task_id TEXT,
      event_type TEXT NOT NULL,
      message TEXT NOT NULL,
      metadata TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (agent_id) REFERENCES agents(id),
      FOREIGN KEY (task_id) REFERENCES agent_tasks(id)
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_missions_user_id ON missions(user_id);
    CREATE INDEX IF NOT EXISTS idx_deployments_mission_id ON deployments(mission_id);
    CREATE INDEX IF NOT EXISTS idx_deployments_user_id ON deployments(user_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_from_agent ON transactions(from_agent_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_to_agent ON transactions(to_agent_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_tx_hash ON transactions(tx_hash);
    CREATE INDEX IF NOT EXISTS idx_activity_agent_id ON activity_events(agent_id);
    CREATE INDEX IF NOT EXISTS idx_activity_mission_id ON activity_events(mission_id);
    CREATE INDEX IF NOT EXISTS idx_agent_tasks_agent_id ON agent_tasks(agent_id);
    CREATE INDEX IF NOT EXISTS idx_agent_tasks_mission_id ON agent_tasks(mission_id);
    CREATE INDEX IF NOT EXISTS idx_agent_events_agent_id ON agent_events(agent_id);
  `);

  return db;
}

export function getDatabase() {
  return new Database(dbPath);
}
