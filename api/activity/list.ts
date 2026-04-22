import { ActivityEventModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { agent_id, mission_id, type, limit = 100 } = req.query;

    let events;
    if (agent_id) {
      events = ActivityEventModel.getByAgent(agent_id, parseInt(limit));
    } else if (mission_id) {
      events = ActivityEventModel.getByMission(mission_id, parseInt(limit));
    } else if (type) {
      events = ActivityEventModel.getByType(type, parseInt(limit));
    } else {
      events = ActivityEventModel.getAll(parseInt(limit));
    }

    return res.status(200).json({ events });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
