import { ActivityEventModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { agent_id, mission_id, type, title, detail, metadata } = req.body;

    if (!type || !title) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const event = ActivityEventModel.create({
      agent_id,
      mission_id,
      type,
      title,
      detail,
      metadata,
      timestamp: new Date().toISOString(),
    });

    return res.status(201).json({ event });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
