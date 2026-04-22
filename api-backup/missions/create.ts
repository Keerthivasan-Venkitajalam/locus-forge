import { MissionModel, AuthService } from '../../src/db/models';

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

    const { prompt, budget_usdc } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Missing prompt' });
    }

    const mission = MissionModel.create(userId, prompt, budget_usdc);
    return res.status(201).json({ mission });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
