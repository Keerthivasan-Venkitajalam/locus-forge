import { initializeDatabase } from './init';
import { AgentModel } from './models/Agent';

export function seedDatabase() {
  // Initialize database
  initializeDatabase();

  // Check if agents already exist
  const existingArchitect = AgentModel.findByKey('architect');
  if (existingArchitect) {
    console.log('Database already seeded with agents');
    return;
  }

  // Create three agents with mock wallet addresses (in production, these would be real Base network addresses)
  const agents = [
    {
      key: 'architect',
      name: 'Architect',
      role: 'Build & Deploy',
      description: 'Generates code and deploys infrastructure',
      wallet_address: '0x1234567890123456789012345678901234567890',
      private_key_encrypted: 'encrypted_key_architect',
      budget_cap_usdc: 100,
      daily_limit_usdc: 50,
      total_spent_usdc: 0,
      status: 'idle',
      uptime_pct: 99.9,
      tasks_completed: 0,
      color: '#38bdf8',
      region: 'us-east-1',
      version: '1.0.0',
    },
    {
      key: 'assessor',
      name: 'Assessor',
      role: 'Security',
      description: 'Scans for vulnerabilities and generates proofs',
      wallet_address: '0x0987654321098765432109876543210987654321',
      private_key_encrypted: 'encrypted_key_assessor',
      budget_cap_usdc: 50,
      daily_limit_usdc: 25,
      total_spent_usdc: 0,
      status: 'idle',
      uptime_pct: 99.95,
      tasks_completed: 0,
      color: '#fbbf24',
      region: 'us-west-2',
      version: '1.0.0',
    },
    {
      key: 'escrow',
      name: 'Escrow',
      role: 'Payments',
      description: 'Validates proofs and releases bounties',
      wallet_address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
      private_key_encrypted: 'encrypted_key_escrow',
      budget_cap_usdc: 200,
      daily_limit_usdc: 100,
      total_spent_usdc: 0,
      status: 'idle',
      uptime_pct: 99.99,
      tasks_completed: 0,
      color: '#34d399',
      region: 'eu-west-1',
      version: '1.0.0',
    },
  ];

  agents.forEach(agent => {
    AgentModel.create(agent);
    console.log(`Created agent: ${agent.name}`);
  });

  console.log('Database seeded successfully');
}
