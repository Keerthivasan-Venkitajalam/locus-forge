import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function initDatabase() {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create agents table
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

    // Create missions table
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

    // Create deployments table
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

    // Create transactions table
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

    // Create activity_events table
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

    // Seed agents if they don't exist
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

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

export { sql };
