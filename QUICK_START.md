# Locus Forge - Quick Start Guide

## Installation

```bash
npm install
```

## Database Setup

The database is automatically initialized when the app starts. To manually initialize:

```typescript
import { initializeDatabase } from './src/db/init';
import { seedDatabase } from './src/db/seed';

initializeDatabase();
seedDatabase();
```

## Running the App

```bash
npm run dev
```

## API Examples

### 1. Sign Up

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "plan": "demo",
    "role": "owner",
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Sign In

```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get Current User

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. List All Agents

```bash
curl -X GET http://localhost:3000/api/agents/list
```

**Response:**
```json
{
  "agents": [
    {
      "id": "architect-uuid",
      "key": "architect",
      "name": "Architect",
      "role": "Build & Deploy",
      "wallet_address": "0x1234567890123456789012345678901234567890",
      "budget_cap_usdc": 100,
      "daily_limit_usdc": 50,
      "total_spent_usdc": 0,
      "status": "idle",
      "uptime_pct": 99.9,
      "tasks_completed": 0,
      "color": "#38bdf8",
      "region": "us-east-1",
      "version": "1.0.0",
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    },
    {
      "id": "assessor-uuid",
      "key": "assessor",
      "name": "Assessor",
      "role": "Security",
      "wallet_address": "0x0987654321098765432109876543210987654321",
      "budget_cap_usdc": 50,
      "daily_limit_usdc": 25,
      "total_spent_usdc": 0,
      "status": "idle",
      "uptime_pct": 99.95,
      "tasks_completed": 0,
      "color": "#fbbf24",
      "region": "us-west-2",
      "version": "1.0.0",
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    },
    {
      "id": "escrow-uuid",
      "key": "escrow",
      "name": "Escrow",
      "role": "Payments",
      "wallet_address": "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
      "budget_cap_usdc": 200,
      "daily_limit_usdc": 100,
      "total_spent_usdc": 0,
      "status": "idle",
      "uptime_pct": 99.99,
      "tasks_completed": 0,
      "color": "#34d399",
      "region": "eu-west-1",
      "version": "1.0.0",
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ]
}
```

### 5. Create Mission

```bash
curl -X POST http://localhost:3000/api/missions/create \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Build me a clone of crewai.com",
    "budget_usdc": 20
  }'
```

**Response:**
```json
{
  "mission": {
    "id": "mission-uuid",
    "user_id": "user-uuid",
    "prompt": "Build me a clone of crewai.com",
    "status": "planning",
    "budget_usdc": 20,
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  }
}
```

### 6. Create Deployment

```bash
curl -X POST http://localhost:3000/api/deployments/create \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "mission_id": "mission-uuid",
    "architect_agent_id": "architect-uuid",
    "name": "crewai-clone",
    "prompt": "Build me a clone of crewai.com",
    "region": "us-east-1",
    "environment": "production"
  }'
```

### 7. Create Transaction

```bash
curl -X POST http://localhost:3000/api/transactions/create \
  -H "Content-Type: application/json" \
  -d '{
    "from_agent_id": "architect-uuid",
    "to_agent_id": "escrow-uuid",
    "amount_usdc": 0.01,
    "tx_hash": "0x6492893d1234567890abcdef1234567890abcdef",
    "kind": "deployment"
  }'
```

**Response:**
```json
{
  "transaction": {
    "id": "tx-uuid",
    "from_agent_id": "architect-uuid",
    "to_agent_id": "escrow-uuid",
    "amount_usdc": 0.01,
    "currency": "USDC",
    "tx_hash": "0x6492893d1234567890abcdef1234567890abcdef",
    "timestamp": "2025-01-15T10:00:00.000Z",
    "status": "pending",
    "kind": "deployment",
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  }
}
```

### 8. List Transactions

```bash
# All transactions
curl -X GET http://localhost:3000/api/transactions/list

# By agent
curl -X GET "http://localhost:3000/api/transactions/list?agent_id=architect-uuid"

# By kind
curl -X GET "http://localhost:3000/api/transactions/list?kind=deployment"
```

### 9. List Activity Events

```bash
# All events
curl -X GET http://localhost:3000/api/activity/list

# By agent
curl -X GET "http://localhost:3000/api/activity/list?agent_id=architect-uuid"

# By type
curl -X GET "http://localhost:3000/api/activity/list?type=deploy"
```

### 10. Create Activity Event

```bash
curl -X POST http://localhost:3000/api/activity/create \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "architect-uuid",
    "mission_id": "mission-uuid",
    "type": "deploy",
    "title": "Deployment started",
    "detail": "Building crewai.com clone",
    "metadata": "{\"files\": 10, \"size\": \"2.5MB\"}"
  }'
```

## Database Inspection

```bash
# Open SQLite database
sqlite3 locus-forge.db

# List all tables
.tables

# View users
SELECT * FROM users;

# View agents
SELECT * FROM agents;

# View transactions
SELECT * FROM transactions;

# View missions
SELECT * FROM missions;

# View deployments
SELECT * FROM deployments;

# View activity events
SELECT * FROM activity_events;

# Exit
.quit
```

## Key Points

1. **Authentication:** All endpoints that require auth use JWT tokens in the `Authorization: Bearer` header
2. **Budget Enforcement:** Transactions are rejected if they exceed agent budget cap
3. **Persistence:** All data is stored in SQLite database at `locus-forge.db`
4. **Agents:** Three agents are pre-seeded: Architect, Assessor, Escrow
5. **Timestamps:** All timestamps are in ISO 8601 format

## Environment Variables

Create a `.env` file:

```
JWT_SECRET=your-secret-key-here
DATABASE_PATH=./locus-forge.db
```

## Troubleshooting

### Database locked error
- Close any other connections to the database
- Restart the app

### Token expired
- Generate a new token by signing in again

### Budget exceeded
- Check agent's `total_spent_usdc` and `budget_cap_usdc`
- Create a new agent with higher budget if needed

### Missing required fields
- Check the API documentation above for required fields
- Ensure all fields are provided in the request body

## Next Steps

1. Update frontend components to use these API endpoints
2. Add real blockchain integration
3. Add WebSocket support for real-time updates
4. Integrate BuildWithLocus API
5. Integrate Firecrawl for URL scraping
