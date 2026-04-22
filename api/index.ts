// Consolidated API handler to stay within Vercel Hobby plan limits
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'locus-forge-secret-key-change-in-production';

export default async function handler(req: any, res: any) {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  const path = pathname.replace('/api/', '');
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);

    // AUTH ROUTES
    if (path === 'auth/signup' && req.method === 'POST') {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const existingUsers = await sql`SELECT id FROM users WHERE email = ${email}`;
      if (existingUsers.length > 0) {
        return res.status(400).json({ error: 'User already exists' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const rows = await sql`
        INSERT INTO users (name, email, password_hash)
        VALUES (${name}, ${email}, ${passwordHash})
        RETURNING id, name, email, created_at
      `;

      const user = rows[0];
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(201).json({
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
        token
      });
    }

    if (path === 'auth/signin' && req.method === 'POST') {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const rows = await sql`
        SELECT id, name, email, password_hash, created_at
        FROM users WHERE email = ${email}
      `;

      if (rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const user = rows[0];
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(200).json({
        user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
        token
      });
    }

    if (path === 'auth/me' && req.method === 'GET') {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: 'Missing authorization token' });
      }

      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string };
      const rows = await sql`
        SELECT id, name, email, created_at FROM users WHERE id = ${decoded.userId}
      `;

      if (rows.length === 0) {
        return res.status(401).json({ error: 'User not found' });
      }

      return res.status(200).json({
        user: { id: rows[0].id, name: rows[0].name, email: rows[0].email, createdAt: rows[0].created_at }
      });
    }

    // AGENTS ROUTES
    if (path === 'agents/list' && req.method === 'GET') {
      const agents = await sql`SELECT * FROM agents ORDER BY id`;
      return res.status(200).json({ agents });
    }

    if (path.startsWith('agents/') && req.method === 'GET') {
      const id = path.split('/')[1];
      const rows = await sql`SELECT * FROM agents WHERE id = ${id}`;
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Agent not found' });
      }
      return res.status(200).json({ agent: rows[0] });
    }

    // TRANSACTIONS ROUTES
    if (path === 'transactions/list' && req.method === 'GET') {
      const transactions = await sql`
        SELECT * FROM transactions ORDER BY created_at DESC LIMIT 100
      `;
      return res.status(200).json({ transactions });
    }

    if (path === 'transactions/create' && req.method === 'POST') {
      const { agent_id, mission_id, kind, amount_usdc, tx_hash } = req.body;
      const rows = await sql`
        INSERT INTO transactions (agent_id, mission_id, kind, amount_usdc, tx_hash, status)
        VALUES (${agent_id}, ${mission_id}, ${kind}, ${amount_usdc}, ${tx_hash}, 'completed')
        RETURNING *
      `;
      return res.status(201).json({ transaction: rows[0] });
    }

    // MISSIONS ROUTES
    if (path === 'missions/create' && req.method === 'POST') {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({ error: 'Missing authorization token' });
      }

      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
      const { prompt, budget_usdc } = req.body;

      const rows = await sql`
        INSERT INTO missions (user_id, prompt, budget_usdc, status)
        VALUES (${decoded.userId}, ${prompt}, ${budget_usdc}, 'pending')
        RETURNING *
      `;
      return res.status(201).json({ mission: rows[0] });
    }

    if (path.startsWith('missions/') && req.method === 'GET') {
      const id = path.split('/')[1];
      const rows = await sql`SELECT * FROM missions WHERE id = ${id}`;
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Mission not found' });
      }
      return res.status(200).json({ mission: rows[0] });
    }

    // DEPLOYMENTS ROUTES
    if (path === 'deployments/create' && req.method === 'POST') {
      const { mission_id, agent_id, url } = req.body;
      const rows = await sql`
        INSERT INTO deployments (mission_id, agent_id, status, url)
        VALUES (${mission_id}, ${agent_id}, 'pending', ${url})
        RETURNING *
      `;
      return res.status(201).json({ deployment: rows[0] });
    }

    if (path.startsWith('deployments/') && req.method === 'GET') {
      const id = path.split('/')[1];
      const rows = await sql`SELECT * FROM deployments WHERE id = ${id}`;
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Deployment not found' });
      }
      return res.status(200).json({ deployment: rows[0] });
    }

    // ACTIVITY ROUTES
    if (path === 'activity/list' && req.method === 'GET') {
      const events = await sql`
        SELECT * FROM activity_events ORDER BY created_at DESC LIMIT 100
      `;
      return res.status(200).json({ events });
    }

    if (path === 'activity/create' && req.method === 'POST') {
      const { agent_id, mission_id, event_type, description } = req.body;
      const rows = await sql`
        INSERT INTO activity_events (agent_id, mission_id, event_type, description)
        VALUES (${agent_id}, ${mission_id}, ${event_type}, ${description})
        RETURNING *
      `;
      return res.status(201).json({ event: rows[0] });
    }

    // DB INIT ROUTE
    if (path === 'db/init' && req.method === 'POST') {
      // Create tables
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS agents (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL,
          wallet_address TEXT NOT NULL,
          budget_cap_usdc DECIMAL(10, 2) DEFAULT 100.00,
          total_spent_usdc DECIMAL(10, 2) DEFAULT 0.00,
          status TEXT DEFAULT 'idle',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS missions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id),
          prompt TEXT NOT NULL,
          budget_usdc DECIMAL(10, 2) NOT NULL,
          status TEXT DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS deployments (
          id SERIAL PRIMARY KEY,
          mission_id INTEGER REFERENCES missions(id),
          agent_id INTEGER REFERENCES agents(id),
          status TEXT DEFAULT 'pending',
          url TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS transactions (
          id SERIAL PRIMARY KEY,
          agent_id INTEGER REFERENCES agents(id),
          mission_id INTEGER REFERENCES missions(id),
          kind TEXT NOT NULL,
          amount_usdc DECIMAL(10, 2) NOT NULL,
          tx_hash TEXT,
          status TEXT DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS activity_events (
          id SERIAL PRIMARY KEY,
          agent_id INTEGER REFERENCES agents(id),
          mission_id INTEGER REFERENCES missions(id),
          event_type TEXT NOT NULL,
          description TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      // Seed agents
      const rows = await sql`SELECT COUNT(*) as count FROM agents`;
      if (rows[0].count === '0') {
        await sql`
          INSERT INTO agents (name, role, wallet_address, budget_cap_usdc, status)
          VALUES 
            ('Architect', 'architect', '0x5677eebe6e008fc6a0c83e94b374a551d44ee8cf', 50.00, 'idle'),
            ('Assessor', 'assessor', '0x5677eebe6e008fc6a0c83e94b374a551d44ee8cf', 30.00, 'idle'),
            ('Escrow', 'escrow', '0x5677eebe6e008fc6a0c83e94b374a551d44ee8cf', 100.00, 'idle')
        `;
      }

      return res.status(200).json({ message: 'Database initialized successfully' });
    }

    return res.status(404).json({ error: 'Not found' });
  } catch (error: any) {
    console.error('API error:', error);
    return res.status(500).json({ error: error.message });
  }
}
