import { initDatabase } from '../../src/db/postgres';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await initDatabase();
    return res.status(200).json({ message: 'Database initialized successfully' });
  } catch (error: any) {
    console.error('Database init error:', error);
    return res.status(500).json({ error: error.message });
  }
}
