import { DeploymentModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const deployment = DeploymentModel.findById(id);
      if (!deployment) {
        return res.status(404).json({ error: 'Deployment not found' });
      }
      return res.status(200).json({ deployment });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === 'PUT') {
    try {
      const deployment = DeploymentModel.update(id, req.body);
      if (!deployment) {
        return res.status(404).json({ error: 'Deployment not found' });
      }
      return res.status(200).json({ deployment });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
