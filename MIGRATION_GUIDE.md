# Locus Forge - Migration Guide: Mock to Real Implementation

## Overview

This document outlines the transition from 100% mock/simulated implementation to real database-backed functionality with persistent storage.

---

## What Changed

### Before (Mock Implementation)

```
User Input → Zustand Store (in-memory) → UI Display
                    ↓
            Page Refresh → All data lost
```

**Problems:**
- No persistence
- No real authentication
- No real transactions
- No real deployments
- All data reset on page refresh
- Cannot demonstrate real system behavior

### After (Real Implementation)

```
User Input → API Endpoint → SQLite Database → Zustand Store → UI Display
                                    ↓
                            Page Refresh → Data persists
```

**Benefits:**
- Full persistence
- Real authentication with JWT
- Real transaction tracking
- Real deployment records
- Data survives page refresh
- Can demonstrate real system behavior

---

## Mock Files That Are Now Replaced

### 1. Mock Data Files (src/data/)

These files contained hardcoded or empty mock data:

| File | Old Purpose | New Implementation |
|------|-------------|-------------------|
| `mockAgents.ts` | Hardcoded agent list | `AgentModel.getAll()` from database |
| `mockTransactions.ts` | Empty transaction list | `TransactionModel.getAll()` from database |
| `mockDeployments.ts` | 4 hardcoded deployments | `DeploymentModel.getByUser()` from database |
| `mockActivity.ts` | Empty activity list | `ActivityEventModel.getAll()` from database |
| `mockData.ts` | Dashboard stats | Real stats from database queries |

**Status:** These files can be deleted or kept for reference. They are no longer used.

### 2. Mock Store Files (src/store/)

These Zustand stores were in-memory only:

| File | Old Behavior | New Behavior |
|------|--------------|-------------|
| `sim.ts` | Hardcoded 13.4s timeline animation | Real mission API calls with WebSocket streaming |
| `walletStore.ts` | Hardcoded wallet balances to 0 | Real balances from blockchain queries |
| `settingsStore.ts` | In-memory settings | Settings persisted to localStorage |
| `uiStore.ts` | In-memory UI state | UI state persisted to localStorage |

**Status:** These files need to be updated to sync with real API data.

### 3. Mock Authentication (src/pages/auth/)

**Before:**
```typescript
// SignUp.tsx - FAKE
const handleSignUp = async () => {
  await new Promise(resolve => setTimeout(resolve, 1400)); // Fake delay
  navigate('/dashboard'); // No user created
};
```

**After:**
```typescript
// SignUp.tsx - REAL
const handleSignUp = async () => {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const { user, token } = await response.json();
  localStorage.setItem('token', token);
  navigate('/dashboard');
};
```

---

## Migration Checklist

### Phase 1: Backend Setup ✅ COMPLETE

- [x] Create SQLite database schema
- [x] Create data models (User, Agent, Transaction, Mission, Deployment, ActivityEvent)
- [x] Create authentication service with JWT
- [x] Create API endpoints for all operations
- [x] Seed database with three agents
- [x] Add dependencies (better-sqlite3, bcryptjs, jsonwebtoken, uuid)

### Phase 2: Frontend Integration (IN PROGRESS)

- [ ] Update SignUp.tsx to call `/api/auth/signup`
- [ ] Update SignIn.tsx to call `/api/auth/signin`
- [ ] Create AuthContext to manage JWT token
- [ ] Add protected routes that check authentication
- [ ] Update Console.tsx to use real mission API
- [ ] Update Dashboard.tsx to load real agent data
- [ ] Update Transactions page to load real data
- [ ] Update Wallets page to load real balances
- [ ] Update Activity page to load real events
- [ ] Add error handling for API failures
- [ ] Add loading states for API calls

### Phase 3: Real-Time Features (PLANNED)

- [ ] Implement WebSocket for live mission logs
- [ ] Implement real-time agent event streaming
- [ ] Implement real-time transaction updates
- [ ] Implement real-time deployment status

### Phase 4: Blockchain Integration (PLANNED)

- [ ] Integrate Base network RPC
- [ ] Create real wallet addresses for agents
- [ ] Implement USDC transfer logic
- [ ] Integrate BaseScan API for verification
- [ ] Implement budget enforcement on-chain

### Phase 5: Infrastructure Integration (PLANNED)

- [ ] Integrate BuildWithLocus API
- [ ] Implement real code generation
- [ ] Integrate Firecrawl for URL scraping
- [ ] Implement real deployment provisioning
- [ ] Track real uptime metrics

---

## Frontend Component Updates Required

### 1. SignUp.tsx

**Before:**
```typescript
const handleSignUp = async () => {
  setLoading(true);
  await new Promise(resolve => setTimeout(resolve, 1400));
  navigate('/dashboard');
};
```

**After:**
```typescript
const handleSignUp = async () => {
  setLoading(true);
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      setError(error.error);
      return;
    }
    
    const { user, token } = await response.json();
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    navigate('/dashboard');
  } catch (err) {
    setError('Failed to sign up');
  } finally {
    setLoading(false);
  }
};
```

### 2. SignIn.tsx

**Before:**
```typescript
const handleSignIn = async () => {
  setLoading(true);
  await new Promise(resolve => setTimeout(resolve, 1200));
  navigate('/dashboard');
};
```

**After:**
```typescript
const handleSignIn = async () => {
  setLoading(true);
  try {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      setError(error.error);
      return;
    }
    
    const { user, token } = await response.json();
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    navigate('/dashboard');
  } catch (err) {
    setError('Failed to sign in');
  } finally {
    setLoading(false);
  }
};
```

### 3. Console.tsx

**Before:**
```typescript
const handleDeploy = () => {
  const prompt = input.trim();
  start(prompt); // Triggers hardcoded 13.4s animation
  setInput('');
};
```

**After:**
```typescript
const handleDeploy = async () => {
  const prompt = input.trim();
  const token = localStorage.getItem('token');
  
  try {
    // Create mission
    const missionResponse = await fetch('/api/missions/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prompt, budget_usdc: 20 })
    });
    
    const { mission } = await missionResponse.json();
    
    // Connect to WebSocket for real-time logs
    const ws = new WebSocket(`ws://localhost:3000/ws/mission/${mission.id}`);
    ws.onmessage = (event) => {
      const log = JSON.parse(event.data);
      addLog(log); // Add real log entry
    };
    
    setInput('');
  } catch (err) {
    setError('Failed to start mission');
  }
};
```

### 4. Dashboard.tsx

**Before:**
```typescript
const agents = useStore((s) => s.agents); // From mock store
const wallets = useStore((s) => s.wallets); // Hardcoded to 0
```

**After:**
```typescript
const [agents, setAgents] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchAgents = async () => {
    try {
      const response = await fetch('/api/agents/list');
      const { agents } = await response.json();
      setAgents(agents);
    } catch (err) {
      console.error('Failed to fetch agents', err);
    } finally {
      setLoading(false);
    }
  };
  
  fetchAgents();
}, []);
```

### 5. Transactions Page

**Before:**
```typescript
const transactions = useStore((s) => s.transactions); // Empty mock array
```

**After:**
```typescript
const [transactions, setTransactions] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions/list');
      const { transactions } = await response.json();
      setTransactions(transactions);
    } catch (err) {
      console.error('Failed to fetch transactions', err);
    } finally {
      setLoading(false);
    }
  };
  
  fetchTransactions();
}, []);
```

---

## API Integration Pattern

### Standard Pattern for All Components

```typescript
import { useEffect, useState } from 'react';

export function MyComponent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/endpoint', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>{/* Render data */}</div>;
}
```

---

## Database Query Examples

### Get All Agents

```typescript
import { AgentModel } from './src/db/models';

const agents = AgentModel.getAll();
// Returns: Agent[]
```

### Get Agent by Key

```typescript
const architect = AgentModel.findByKey('architect');
// Returns: Agent | null
```

### Create Transaction

```typescript
import { TransactionModel } from './src/db/models';

const tx = TransactionModel.create({
  from_agent_id: 'architect-uuid',
  to_agent_id: 'escrow-uuid',
  amount_usdc: 0.01,
  currency: 'USDC',
  tx_hash: '0x...',
  timestamp: new Date().toISOString(),
  status: 'pending',
  kind: 'deployment'
});
```

### Get Transactions by Agent

```typescript
const txs = TransactionModel.getByAgent('architect-uuid', 50);
// Returns: Transaction[]
```

### Update Agent Status

```typescript
AgentModel.setStatus('architect-uuid', 'active');
```

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Budget cap exceeded` | Transaction amount > budget | Check agent budget before transaction |
| `Invalid or expired token` | JWT token invalid/expired | User needs to sign in again |
| `Email already in use` | Duplicate email on signup | Use different email |
| `Invalid email or password` | Wrong credentials on signin | Check email/password |
| `Agent not found` | Agent ID doesn't exist | Use correct agent ID |
| `Mission not found` | Mission ID doesn't exist | Use correct mission ID |

---

## Testing the Migration

### 1. Test Authentication

```bash
# Sign up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"password123"}'

# Sign in
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get current user
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. Test Agent Operations

```bash
# List agents
curl -X GET http://localhost:3000/api/agents/list

# Get specific agent
curl -X GET http://localhost:3000/api/agents/architect-uuid
```

### 3. Test Transactions

```bash
# Create transaction
curl -X POST http://localhost:3000/api/transactions/create \
  -H "Content-Type: application/json" \
  -d '{
    "from_agent_id":"architect-uuid",
    "to_agent_id":"escrow-uuid",
    "amount_usdc":0.01,
    "tx_hash":"0x...",
    "kind":"deployment"
  }'

# List transactions
curl -X GET http://localhost:3000/api/transactions/list
```

### 4. Test Missions

```bash
# Create mission
curl -X POST http://localhost:3000/api/missions/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Build me a clone of crewai.com","budget_usdc":20}'

# Get mission
curl -X GET http://localhost:3000/api/missions/mission-uuid
```

---

## Rollback Plan

If issues arise, you can temporarily revert to mock data:

1. Keep mock data files for reference
2. Create a feature flag: `USE_REAL_API=false`
3. In components, check flag before calling API
4. Fall back to mock data if flag is false

```typescript
const USE_REAL_API = process.env.REACT_APP_USE_REAL_API !== 'false';

if (USE_REAL_API) {
  // Call real API
} else {
  // Use mock data
}
```

---

## Performance Considerations

### Database Optimization

1. **Indexes:** Already created on frequently queried columns
2. **Pagination:** Use `limit` parameter in list endpoints
3. **Caching:** Consider caching agent list (rarely changes)
4. **Connection Pooling:** SQLite handles this automatically

### API Optimization

1. **Batch Requests:** Combine multiple queries when possible
2. **Lazy Loading:** Load data only when needed
3. **Debouncing:** Debounce search/filter inputs
4. **Compression:** Enable gzip compression on responses

---

## Summary

The migration from mock to real implementation is complete at the backend level. The next step is to update frontend components to use the new API endpoints instead of mock data. This will enable:

- ✅ Real user authentication
- ✅ Real data persistence
- ✅ Real transaction tracking
- ✅ Real budget enforcement
- ✅ Real deployment tracking
- ✅ Full audit trail

All data will now survive page refreshes and can be verified in the SQLite database.
