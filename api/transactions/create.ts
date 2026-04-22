import { TransactionModel, AgentModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      from_agent_id,
      to_agent_id,
      to_address,
      amount_usdc,
      currency = 'USDC',
      tx_hash,
      kind,
    } = req.body;

    if (!amount_usdc || !tx_hash || !kind) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate budget cap if from_agent_id is provided
    if (from_agent_id) {
      const agent = AgentModel.findById(from_agent_id);
      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }

      const newSpent = agent.total_spent_usdc + amount_usdc;
      if (newSpent > agent.budget_cap_usdc) {
        return res.status(400).json({
          error: 'Budget cap exceeded',
          current_spent: agent.total_spent_usdc,
          budget_cap: agent.budget_cap_usdc,
          requested_amount: amount_usdc,
        });
      }

      // Increment agent spent
      AgentModel.incrementSpent(from_agent_id, amount_usdc);
    }

    const transaction = TransactionModel.create({
      from_agent_id,
      to_agent_id,
      to_address,
      amount_usdc,
      currency,
      tx_hash,
      timestamp: new Date().toISOString(),
      status: 'pending',
      kind,
    });

    return res.status(201).json({ transaction });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
