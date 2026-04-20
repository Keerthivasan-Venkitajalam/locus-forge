# Locus Forge

**Autonomous Agent Command Center** — a premium, full-featured SaaS frontend for orchestrating software agents with programmable escrow settlement.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Deploy to Vercel

```bash
vercel --prod
```

---

## Routes

| Path | Page |
|---|---|
| `/` | Landing page (cinematic hero, canvas network) |
| `/dashboard` | Main operations console |
| `/agents` | Agent grid with search/filter |
| `/agents/architect` | Architect Agent detail |
| `/agents/assessor` | Assessor Agent detail |
| `/agents/escrow` | Escrow Agent detail |
| `/deployments` | Infrastructure overview with expandable drawers |
| `/transactions` | Full fintech ledger with modal detail |
| `/wallets` | Wallet balances, donut charts, budget controls |
| `/activity` | Full event timeline with group filters |
| `/reports` | Analytics with SVG bar + area charts |
| `/settings` | Mode toggle, API config, reset |
| `/*` | Premium 404 with canvas glitch effect |

---

## Architecture

```
src/
├── App.tsx                         # Root — BrowserRouter + AppRoutes
├── routes/
│   └── AppRoutes.tsx               # All route definitions
├── components/
│   ├── layout/
│   │   └── AppShell.tsx            # Collapsible sidebar + topbar + breadcrumbs + page transitions
│   ├── dashboard/
│   │   ├── AgentGraph.tsx          # Radial triangular mesh with SVG animated paths + particles
│   │   ├── AgentCards.tsx          # Per-agent status cards with scan lines
│   │   ├── CommandBar.tsx          # Prompt input + suggestions dropdown
│   │   ├── IntelligencePanel.tsx   # Live log stream + animated wallet balances
│   │   ├── TransactionsTable.tsx   # Animated ledger
│   │   ├── DeploymentsPanel.tsx    # Shimmer progress bars
│   │   └── CompletionModal.tsx     # Mission complete overlay
│   └── shared/
│       ├── Panel.tsx               # Glass panel wrapper + PanelHeader
│       ├── PageHeader.tsx          # Tag / title / subtitle / actions
│       ├── StatusBadge.tsx         # Animated status pill (14 states)
│       ├── MetricCard.tsx          # Animated metric stat card
│       ├── SearchBar.tsx           # Clearable search input
│       ├── EmptyState.tsx          # Empty state with icon
│       ├── LoadingState.tsx        # Skeleton loader + SpinnerIcon
│       └── Btn.tsx                 # primary / ghost / outline / danger variants
├── pages/
│   ├── Landing.tsx                 # Canvas network, hero, stats, timeline, CTA
│   ├── Dashboard.tsx               # Full operations console
│   ├── Agents.tsx                  # Agent grid
│   ├── AgentDetail.tsx             # Per-agent detail with sparkline + timeline
│   ├── Deployments.tsx             # Expandable deployment rows
│   ├── Transactions.tsx            # Filterable ledger with BaseScan modal
│   ├── Wallets.tsx                 # Donut charts + budget controls
│   ├── Activity.tsx                # Event timeline with type filters
│   ├── Reports.tsx                 # SVG charts + performance table
│   ├── Settings.tsx                # Toggle + text inputs + reset
│   └── NotFound.tsx                # 404 with canvas glitch
├── store/
│   ├── sim.ts                      # Main simulation store (13-second timeline)
│   ├── uiStore.ts                  # Sidebar collapse, active nav
│   ├── walletStore.ts              # Wallet balances + budget limits
│   └── settingsStore.ts            # Mode, API URLs, notification prefs
├── hooks/
│   ├── useCountUp.ts               # Smooth animated number counter
│   ├── useAnimatedCounter.ts       # Re-export alias
│   ├── useSimulation.ts            # Simulation state hook
│   └── useWebSocket.ts             # Live WS connection hook
├── data/
│   ├── mockAgents.ts               # 3 rich agent definitions
│   ├── mockTransactions.ts         # 24 seeded transactions
│   ├── mockDeployments.ts          # 4 deployments with services + metrics
│   └── mockActivity.ts             # 18 activity timeline events
├── utils/
│   ├── formatCurrency.ts           # USDC, USD, compact formatters
│   ├── formatTxHash.ts             # shortHash, explorerUrl, randHash
│   ├── formatDate.ts               # fmtTime, fmtDate, fmtRelative, fmtDuration
│   └── cn.ts                       # cn() re-export
└── config/
    └── config.ts                   # Central env config
```

---

## Environment Variables

```bash
# .env.local
VITE_WS_URL=wss://your-backend.com/ws
VITE_SIMULATION_MODE=true
VITE_API_BASE_URL=https://your-backend.com
```

---

## Design System

- **Dark graphite** base `#0a0b0e` with layered glass panels
- **Syne** display font · **DM Sans** body · **JetBrains Mono** code
- Agent colors: Architect `#4fc3f7` · Assessor `#f59e0b` · Escrow `#34d399`
- Framer Motion page transitions, panel entrances, number counters
- Collapsible sidebar with active state indicator + `layoutId` spring animation
