import { TransactionModel } from '../../src/db/models';

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { agent_id, kind, limit = 100 } = req.query;

    let transactions;
    if (agent_id) {
      transactions = TransactionModel.getByAgent(agent_id, parseInt(limit));
    } else if (kind) {
      transactions = TransactionModel.getByKind(kind, parseInt(limit));
    } else {
      transactions = TransactionModel.getAll(parseInt(limit));
    }

    return res.status(200).json({ transactions });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
}
