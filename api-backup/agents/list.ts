import { AgentModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const agents = AgentModel.getAll();
    return res.status(200).json({ agents });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
