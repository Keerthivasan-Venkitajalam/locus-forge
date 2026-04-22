import { MissionModel, DeploymentModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const mission = MissionModel.findById(id);
      if (!mission) {
        return res.status(404).json({ error: 'Mission not found' });
      }

      const deployments = DeploymentModel.getByMission(id);

      return res.status(200).json({ mission, deployments });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const mission = MissionModel.update(id, req.body);
      if (!mission) {
        return res.status(404).json({ error: 'Mission not found' });
      }
      return res.status(200).json({ mission });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
