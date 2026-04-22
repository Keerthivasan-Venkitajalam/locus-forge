import { AgentModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const agent = AgentModel.findById(id);
      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }
      return res.status(200).json({ agent });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const agent = AgentModel.update(id, req.body);
      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }
      return res.status(200).json({ agent });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
