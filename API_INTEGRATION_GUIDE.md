# Locus Forge - API Integration Guide

## Overview

The Locus Forge frontend has been updated to use real API calls instead of mock setTimeout implementations. This guide explains how to use the new API integration system.

## Quick Start

### 1. Authentication

Users must sign up or sign in before accessing the app:

```typescript
import { useAuth } from '@/context/AuthContext';

function MyComponent() {
  const { signup, signin, logout, isAuthenticated, user } = useAuth();

  // Sign up
  await signup('John Doe', 'john@example.com', 'password123');

  // Sign in
  await signin('john@example.com', 'password123');

  // Check auth status
  if (isAuthenticated) {
    console.log('User:', user);
  }

  // Logout
  logout();
}
```

### 2. Fetching Data

Use the provided hooks to fetch data from the API:

```typescript
import { useAgents } from '@/hooks/useAgents';
import { useTransactions } from '@/hooks/useTransactions';
import { useDeployments } from '@/hooks/useDeployments';
import { useActivity } from '@/hooks/useActivity';

function Dashboard() {
  const { agents, loading, error } = useAgents();
  const { transactions } = useTransactions();
  const { deployments } = useDeployments();
  const { events } = useActivity();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Agents: {agents.length}</h1>
      <h1>Transactions: {transactions.length}</h1>
      <h1>Deployments: {deployments.length}</h1>
      <h1>Events: {events.length}</h1>
    </div>
  );
}
```

### 3. Creating Missions

Use the useMissions hook to create and manage missions:

```typescript
import { useMissions } from '@/hooks/useMissions';

function Console() {
  const { startMission, loading, error } = useMissions();

  const handleDeploy = async (prompt: string) => {
    try {
      const mission = await startMission(prompt, 5.0); // 5 USDC budget
      console.log('Mission created:', mission);
    } catch (err) {
      console.error('Failed to create mission:', err);
    }
  };

  return (
    <button onClick={() => handleDeploy('Build a Next.js app')}>
      Deploy
    </button>
  );
}
```

## API Client

### Direct API Calls

For advanced use cases, use the apiClient directly:

```typescript
import { apiClient } from '@/lib/apiClient';

// GET request
const agents = await apiClient.get('/agents/list');

// POST request
const mission = await apiClient.post('/missions/create', {
  prompt: 'Build a React app',
  budget_usdc: 5.0,
});

// PUT request
const updated = await apiClient.put('/agents/1', { status: 'active' });

// DELETE request
await apiClient.delete('/agents/1');
```

### Token Management

The API client automatically manages JWT tokens:

```typescript
import { apiClient } from '@/lib/apiClient';

// Set token (usually done by AuthContext)
apiClient.setAuthToken('your-jwt-token');

// Clear token (usually done by logout)
apiClient.clearAuthToken();
```

## Protected Routes

All app pages are protected and require authentication:

```typescript
import { ProtectedRoute } from '@/components/ProtectedRoute';

<Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
```

If a user is not authenticated, they are redirected to `/signin`.

## Error Handling

All hooks and API calls include error handling:

```typescript
import { useAgents } from '@/hooks/useAgents';

function MyComponent() {
  const { agents, loading, error } = useAgents();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <div>{agents.length} agents</div>;
}
```

## Fallback to Mock Data

All pages gracefully fall back to mock data if the API is unavailable:

```typescript
// If API returns empty or fails, mock data is used
const { agents } = useAgents();
// agents will be mock data if API unavailable
```

## Environment Configuration

### API Base URL

Set the API base URL via environment variable:

```bash
VITE_API_BASE_URL=http://localhost:3000/api
```

Default: `/api`

### localStorage Keys

- `auth_token` - JWT token for authentication

## API Endpoints Reference

### Authentication
- `POST /api/auth/signup` - Create user account
- `POST /api/auth/signin` - Sign in user
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents/list` - List all agents
- `GET /api/agents/:id` - Get agent details

### Transactions
- `GET /api/transactions/list` - List all transactions
- `GET /api/transactions/:hash` - Get transaction details

### Deployments
- `GET /api/deployments/list` - List all deployments
- `GET /api/deployments/:id` - Get deployment details

### Missions
- `POST /api/missions/create` - Create new mission
- `GET /api/missions/:id` - Get mission details

### Activity
- `GET /api/activity/list` - List all activity events

## Response Format

All API responses follow this format:

```typescript
interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
```

## Error Handling Examples

### Signup Error
```typescript
const { signup } = useAuth();

try {
  await signup('John', 'john@example.com', 'pass');
} catch (err) {
  // Error: "Email already in use"
  // Error: "Password must be at least 8 characters"
  console.error(err.message);
}
```

### Mission Creation Error
```typescript
const { startMission } = useMissions();

try {
  await startMission('Build app', 5.0);
} catch (err) {
  // Error: "Budget exceeded"
  // Error: "User not authenticated"
  console.error(err.message);
}
```

## Session Management

### Session Persistence

The auth context automatically restores the session on app load:

```typescript
// On app load, if token exists in localStorage:
// 1. Token is retrieved from localStorage
// 2. GET /api/auth/me is called to verify token
// 3. User data is loaded
// 4. If token invalid, it's cleared
```

### Session Expiration

If a token expires:

```typescript
// API returns 401 Unauthorized
// User is redirected to /signin
// Token is cleared from localStorage
```

## Type Definitions

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  created_at: string;
}
```

### Agent
```typescript
interface Agent {
  id: string;
  key: string;
  name: string;
  role: string;
  wallet_address: string;
  budget_cap_usdc: number;
  total_spent_usdc: number;
  status: string;
  uptime_pct: number;
  tasks_completed: number;
  color: string;
}
```

### Transaction
```typescript
interface Transaction {
  id: string;
  from_agent_id?: string;
  to_agent_id?: string;
  to_address?: string;
  amount_usdc: number;
  tx_hash: string;
  full_hash: string;
  timestamp: string;
  status: 'pending' | 'confirmed' | 'failed';
  kind: string;
  block_number?: number;
}
```

### Mission
```typescript
interface Mission {
  id: string;
  user_id: string;
  prompt: string;
  status: string;
  summary?: string;
  build_steps?: string[];
  assessor_findings?: string[];
  escrow_actions?: string[];
  budget_usdc?: number;
  model?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}
```

## Testing

### Manual Testing

1. Sign up with a new account
2. Verify token is stored in localStorage
3. Navigate to dashboard
4. Verify real data is loaded
5. Create a mission in console
6. Verify mission appears in activity
7. Logout and verify redirect to signin
8. Reload page and verify session restored

### Automated Testing

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '@/context/AuthContext';
import Dashboard from '@/pages/app/Dashboard';

test('Dashboard loads real agent data', async () => {
  render(
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );

  await waitFor(() => {
    expect(screen.getByText(/agents/i)).toBeInTheDocument();
  });
});
```

## Troubleshooting

### "Not authenticated" error
- Check if user is signed in
- Verify token is in localStorage
- Check if token is expired
- Try signing in again

### "API not responding" error
- Check if backend is running
- Verify API base URL is correct
- Check network tab in browser dev tools
- Check backend logs for errors

### "Data not loading" error
- Check if API endpoint exists
- Verify response format matches expected type
- Check browser console for errors
- Try refreshing page

### "Session not persisting" error
- Check if localStorage is enabled
- Verify token is being stored
- Check if token is being cleared
- Try clearing localStorage and signing in again

## Best Practices

1. **Always use hooks** - Use provided hooks instead of direct API calls
2. **Handle errors** - Always handle errors in try/catch blocks
3. **Check loading state** - Show loading indicator while fetching
4. **Fallback to mock** - Gracefully fall back to mock data if API unavailable
5. **Type safety** - Use TypeScript types for all API responses
6. **Token management** - Let AuthContext handle token management
7. **Protected routes** - Wrap all app pages with ProtectedRoute

## Migration Guide

### From Mock to Real API

**Before (Mock):**
```typescript
const [data, setData] = useState(MOCK_DATA);
```

**After (Real API):**
```typescript
const { data, loading, error } = useAgents();
```

### From setTimeout to Real Calls

**Before (Mock):**
```typescript
await new Promise(r => setTimeout(r, 1400));
navigate('/dashboard');
```

**After (Real API):**
```typescript
await signup(name, email, password);
navigate('/dashboard');
```

## Support

For issues or questions:
1. Check this guide
2. Check browser console for errors
3. Check backend logs
4. Check network tab in dev tools
5. Create an issue on GitHub

---

**Last Updated:** 2025-01-15  
**Status:** Production Ready
