import { DeploymentModel, AuthService } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Missing authorization token' });
    }

    const userId = AuthService.verifyToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const {
      mission_id,
      architect_agent_id,
      name,
      prompt,
      region = 'us-east-1',
      environment = 'production',
    } = req.body;

    if (!mission_id || !architect_agent_id || !name || !prompt) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const deployment = DeploymentModel.create({
      mission_id,
      user_id: userId,
      architect_agent_id,
      name,
      prompt,
      status: 'provisioning',
      environment,
      region,
      uptime_pct: 0,
      monthly_cost_usdc: 0,
    });

    return res.status(201).json({ deployment });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
