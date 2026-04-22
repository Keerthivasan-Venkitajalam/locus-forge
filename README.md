<div align="center">
  <img src="public/logo.png" alt="Locus Forge Logo" width="200" />

# Locus Forge

### Autonomous Software Factory · Self-Building · Self-Auditing · Self-Paying

One sentence in. A deployed, audited, paid, on-chain verified system out.

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?style=for-the-badge)](README.md)
[![License](https://img.shields.io/badge/license-Proprietary-red.svg?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![BuildWithLocus](https://img.shields.io/badge/BuildWithLocus-Integrated-4FC3F7.svg?style=for-the-badge)](api/locus/build/)
[![PayWithLocus](https://img.shields.io/badge/PayWithLocus-Integrated-10B981.svg?style=for-the-badge)](api/locus/checkout/)
[![Base](https://img.shields.io/badge/Base-USDC%20On--Chain-0052FF.svg?style=for-the-badge&logo=coinbase&logoColor=white)](https://base.org/)
[![Status](https://img.shields.io/badge/Status-Runs%20Locally-orange.svg?style=for-the-badge)](README.md#deployment-status)

[About](#about) | [Demo Flow](#demo-flow) | [Architecture](#architecture) | [Agent Pipeline](#agent-pipeline) | [Getting Started](#getting-started) | [API](#api-reference) | [Design System](#design-system)

</div>

---

## Table of Contents

- [About](#about)
- [Demo Flow](#demo-flow)
- [Architecture](#architecture)
- [Agent Pipeline](#agent-pipeline)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Design System](#design-system)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Developers](#developers)
- [License](#license)

---

## About

Locus Forge is a closed-loop autonomous system where AI agents **build software**, **deploy it on BuildWithLocus infrastructure**, **attack it for vulnerabilities**, and **pay each other for verified bugs** — all governed by programmable Locus wallets with hard spending limits.

### What it does

- Accepts a single natural language instruction from the user
- **Architect Agent** scrapes the target URL via Firecrawl, generates a full React application file-by-file in a live streaming session, and deploys containers + database on BuildWithLocus via REST API
- **Assessor Agent** attacks the live deployment: security scans, API fuzzing, dependency audits, generates cryptographic proof of vulnerabilities
- **Escrow Controller** validates the proof and releases a USDC bounty to the Assessor's wallet on the Base network
- Every action produces a **verifiable on-chain transaction hash** — full audit trail on BaseScan

### Why this wins Week 2

| Week 1 mistake (Flowpay) | Week 2 correction (Locus Forge) |
|--------------------------|----------------------------------|
| Locus was the payment layer | Locus **IS** the architecture |
| Agents used Locus at the end | Agents **cannot act** without Locus |
| Single-agent flow | Multi-agent economy with distinct wallets |
| No BuildWithLocus usage | BuildWithLocus provisions all infrastructure |

---

## Demo Flow

| Step | Action | What Judges See |
|------|--------|-----------------|
| 1 | Open landing page | Animated Build→Deploy→Audit→Pay flow diagram |
| 2 | Sign up / sign in | Dashboard loads with live wallet balances visible |
| 3 | Type: `Build me a clone of crewai.com` | Architect Agent activates — streaming logs begin |
| 4 | Firecrawl scrapes crewai.com | Real content, structure, and assets gathered live |
| 5 | Code generates in real time | File explorer updates: App.jsx, Header.jsx, Hero.jsx, Logos.jsx… |
| 6 | Error appears in sandbox | Malformed URL + style incompatibility detected |
| 7 | Type: `Fix the errors` | Agent self-corrects, rebuilds in real time — no context switch |
| 8 | Deployment goes live | BuildWithLocus subdomain URL appears in deployments panel |
| 9 | Assessor Agent activates | Node glows orange — `Running vulnerability scan…` |
| 10 | Bug found + proof generated | Escrow releases USDC bounty — BaseScan tx hash visible |

---

## Architecture

```mermaid
graph TB
  UI[Frontend Dashboard] --> API[Vercel Serverless API]
  API --> MISSION[Mission Planner<br/>openai/gpt-4.1-nano]
  API --> BWL[BuildWithLocus PaaS]
  API --> PWL[PayWithLocus Checkout]

  BWL --> ARCH[Architect Agent]
  ARCH --> SCRAPE[Firecrawl Scrape]
  ARCH --> CODEGEN[Live Code Generation]
  ARCH --> SANDBOX[E2B Sandbox]
  ARCH --> DEPLOY[Container Deploy]

  DEPLOY --> ASSESS[Assessor Agent]
  ASSESS --> SCAN[Security Scan]
  ASSESS --> FUZZ[API Fuzzing]
  ASSESS --> PROOF[Cryptographic Proof]

  PROOF --> ESCROW[Escrow Controller]
  ESCROW --> PWL
  PWL --> BASE[Base Network USDC]
  BASE --> AUDIT[BaseScan Audit Trail]

  UI --> WS[WebSocket Event Stream]
  WS --> LOGS[Live Log Panel]

  style ARCH fill:#1e40af,stroke:#3b82f6,stroke-width:2px,color:#fff
  style ASSESS fill:#92400e,stroke:#f59e0b,stroke-width:2px,color:#fff
  style ESCROW fill:#065f46,stroke:#10b981,stroke-width:2px,color:#fff
  style BWL fill:#1e3a5f,stroke:#4fc3f7,stroke-width:2px,color:#fff
  style PWL fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff
  style BASE fill:#1e3a8a,stroke:#6366f1,stroke-width:2px,color:#fff
```

### Core Components

| Component | Responsibility |
|-----------|----------------|
| Vercel Serverless API | Mission planning, BuildWithLocus deploy trigger, PayWithLocus checkout |
| Architect Agent | Scrapes target URL, generates React app file-by-file, deploys via BuildWithLocus |
| Assessor Agent | Security scans, API fuzzing, dependency audits, proof generation |
| Escrow Controller | Validates proof, reserves and releases USDC bounty on Base |
| WebSocket Stream | Real-time agent event streaming to frontend log panel |
| Zustand Store | Agent state, wallet balances, deployment progress, transaction log |

---

## Agent Pipeline

### Stage 1: Parse & Plan
- Accept natural language prompt
- Call `openai/gpt-4.1-nano` via Vercel AI Gateway to generate structured mission plan
- Create PayWithLocus checkout for mission commission ($0.01 USDC)

### Stage 2: Architect — Scrape & Generate
- Firecrawl scrapes target URL (e.g. crewai.com)
- Agent generates React application file-by-file, streamed live
- Files appear in real time: `index.css`, `App.jsx`, `Header.jsx`, `Hero.jsx`, `Logos.jsx`, `Features.jsx`, `Stats.jsx`, `Platform.jsx`, `Audience.jsx`

### Stage 3: Architect — Deploy
- BuildWithLocus REST API provisions container + database
- Agent pays for infrastructure from its own Locus-constrained wallet
- Budget cap enforced — agent cannot exceed daily limit

### Stage 4: Assessor — Attack
- Assessor Agent activates against live deployment
- Runs security scans, dependency checks, API fuzzing
- On finding vulnerability: generates cryptographic proof

### Stage 5: Escrow — Settle
- Escrow Controller validates proof
- Releases USDC bounty to Assessor's wallet on Base network
- Transaction hash recorded — visible on BaseScan

### Stage 6: Audit
- All actions logged with on-chain tx hashes
- Full audit trail exposed via REST endpoint and transactions table

```mermaid
sequenceDiagram
  participant U as User
  participant C as Console
  participant A as Architect Agent
  participant BWL as BuildWithLocus
  participant AS as Assessor Agent
  participant E as Escrow Controller
  participant B as Base Network

  U->>C: "Build me a clone of crewai.com"
  C->>A: Start mission
  A->>A: Scrape crewai.com via Firecrawl
  A->>C: Stream files live (App.jsx, Hero.jsx…)
  A->>BWL: Deploy container + DB via REST API
  BWL-->>A: Deployment URL
  A->>C: Error detected in sandbox
  U->>C: "Fix the errors"
  A->>A: Self-correct, rebuild
  A-->>C: Applied 10 files successfully
  A->>AS: Deployment live — begin assessment
  AS->>AS: Security scan + API fuzzing
  AS->>E: Submit vulnerability proof
  E->>B: Release USDC bounty
  B-->>E: Transaction hash confirmed
  E-->>C: Bounty released — tx hash visible
```

---

## Tech Stack

### Frontend

| Tech | Purpose |
|------|---------|
| React 18 + Vite + TypeScript | Application framework |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Page transitions, panel animations, number counters |
| Zustand | Global state — agents, wallets, deployments, logs |
| React Router v6 | Client-side routing |
| Lucide React | Icon system |

### AI & Integrations

| Integration | Purpose |
|-------------|---------|
| Vercel AI Gateway | Routes to `openai/gpt-4.1-nano` — mission planning |
| Firecrawl | Scrapes target URL for Architect Agent |
| BuildWithLocus PaaS | Agent-native container + DB provisioning |
| PayWithLocus | USDC checkout, escrow reserve/release on Base |
| BaseScan | On-chain audit trail for all transactions |

### Infrastructure

| Layer | Tech |
|-------|------|
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Serverless API | Vercel Functions (TypeScript) |
| On-chain | Base network (USDC) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment

```bash
cp .env.example .env
# Fill in your keys — see Configuration section
```

### 3) Run development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 4) Build for production

```bash
npm run build
```

### 5) Deploy to Vercel

```bash
vercel --prod
```

> **Note: See [Deployment Status](#deployment-status) below — this project runs locally due to API rate limits and BuildWithLocus instability during the hackathon window.**

---

## Deployment Status

> **This project is not deployed to a live URL.**

### Why

Two compounding issues blocked production deployment during the hackathon window:

**1. Vercel AI Gateway rate limit**
The `openai/gpt-4.1-nano` key hit its rate limit during final testing. The mission planning endpoint (`api/mission/start.ts`) has a full fallback plan generator so the pipeline continues without breaking — but live deployment would surface this to judges immediately.

**2. BuildWithLocus API instability**
Wes (Founding Engineer at Locus) posted in the official Discord on Apr 21, 2026:

> *"@everyone I know there's been some errors with build with locus — I'm unfortunately going to be offline for most of today so won't be able to debug. If the errors are blocking you completing your project we will take this into account during submissions and won't count this against you."*

The BuildWithLocus deployment endpoint was returning intermittent errors during the submission window. Our integration code (`api/_lib/locus.ts`) is complete and correct — the multi-step auth flow, project creation, environment resolution, service provisioning, and deployment trigger are all implemented. The API instability was on the platform side, acknowledged by the Locus team.

### What this means for judges

- **The demo video is real.** Every frame was recorded from a locally running instance with live API calls.
- **The on-chain transaction is real.** Hash `0x6492893d912556fed81bd6c0bc0f0d82fdf1bd40ea5593356d47e5f1921bfcf` on Base block 45004428 is verifiable on BaseScan.
- **All integration code is in this repo.** Nothing is mocked or stubbed in the API layer — `api/_lib/locus.ts`, `api/mission/start.ts`, `src/lib/locusRuntimeApi.ts` contain the full real implementations.
- **Run it locally** with `npm install && npm run dev` — the simulation pipeline runs fully offline, and live mode activates when valid API keys are provided in `.env`.

---

## Configuration

Copy `.env.example` to `.env` and fill in values.

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_AI_MODEL` | AI model for mission planning | `openai/gpt-4.1-nano` |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key | unset |
| `AI_GATEWAY_MODEL` | Model passed to gateway | `openai/gpt-4.1-nano` |
| `LOCUS_API_KEY` | PayWithLocus API key | unset |
| `LOCUS_CHECKOUT_API_BASE` | PayWithLocus checkout base URL | `https://beta-api.paywithlocus.com` |
| `BUILDWITHLOCUS_API_BASE` | BuildWithLocus API base URL | `https://beta-api.buildwithlocus.com/v1` |
| `BUILDWITHLOCUS_API_KEY` | BuildWithLocus API key | unset |
| `BUILDWITHLOCUS_PROJECT_ID` | BuildWithLocus project ID | unset |
| `BUILDWITHLOCUS_ENVIRONMENT_ID` | BuildWithLocus environment ID | unset |
| `BUILDWITHLOCUS_SERVICE_ID` | BuildWithLocus service ID | unset |
| `VITE_WS_URL` | WebSocket URL for live events | unset |
| `VITE_API_BASE_URL` | Backend API base URL | unset |
| `VITE_SIMULATION_MODE` | Run in simulation mode | `false` |

---

## API Reference

### Mission

- `POST /api/mission/start` — Plan mission via AI Gateway, create BuildWithLocus deployment + PayWithLocus checkout

### BuildWithLocus

- `POST /api/locus/build` — Trigger container deployment via BuildWithLocus REST API
- `GET /api/locus/build/status` — Poll deployment health

### PayWithLocus

- `POST /api/locus/checkout` — Create USDC checkout session
- `POST /api/locus/checkout/settle` — Settle escrow after proof validation

### Example mission request

```json
{
  "prompt": "Build me a clone of crewai.com",
  "budgetCap": 20
}
```

### Example mission response

```json
{
  "mission": {
    "summary": "Clone crewai.com — React app with hero, features, platform sections",
    "buildSteps": ["Scrape crewai.com", "Generate React components", "Deploy on BuildWithLocus"],
    "escrowActions": ["Reserve $0.01 USDC commission", "Release bounty on proof"]
  },
  "deployment": {
    "deploymentId": "dep_abc123",
    "serviceUrl": "https://svc-xyz.buildwithlocus.com"
  },
  "checkout": {
    "id": "chk_abc123",
    "checkoutUrl": "https://beta-checkout.paywithlocus.com/chk_abc123"
  }
}
```

---

## Design System

- **Dark graphite** base `#0a0b0e` with layered glass panels
- **Syne** display font · **DM Sans** body · **JetBrains Mono** code/terminal
- Agent color system:

| Agent | Color | Hex |
|-------|-------|-----|
| Architect | Electric blue | `#4fc3f7` |
| Assessor | Amber | `#f59e0b` |
| Escrow | Emerald | `#34d399` |

- Framer Motion page transitions, panel entrances, number counters
- Collapsible sidebar with active state indicator + `layoutId` spring animation
- Terminal-style log panel with per-agent color coding and tone states

### Logo

The Locus Forge logo encodes the system architecture as a visual symbol — a continuous triangular loop with three nodes:

- **Blue (top)** — Architect Agent: code generation + infrastructure deployment (`</>`)
- **Orange (left)** — Assessor Agent: security scanning + vulnerability detection (shield)
- **Green (right)** — Escrow Agent: proof validation + USDC payment release (wallet)

Directional arrows in the loop represent the autonomous execution flow: `Architect → Assessor → Escrow → Architect`. No start, no end — the system is perpetual.

---

## Project Structure

```text
locus-forge/
├── public/
│   └── logo.png
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppShell.tsx          # Collapsible sidebar + topbar + breadcrumbs
│   │   ├── dashboard/
│   │   │   ├── AgentGraph.tsx        # Radial triangular mesh — animated SVG + particles
│   │   │   ├── AgentCards.tsx        # Per-agent status cards with scan lines
│   │   │   ├── CommandBar.tsx        # Prompt input + suggestions dropdown
│   │   │   ├── IntelligencePanel.tsx # Live log stream + animated wallet balances
│   │   │   ├── TransactionsTable.tsx # Animated fintech ledger
│   │   │   ├── DeploymentsPanel.tsx  # Shimmer progress bars
│   │   │   └── CompletionModal.tsx   # Mission complete overlay
│   │   └── shared/
│   │       ├── Panel.tsx             # Glass panel wrapper + PanelHeader
│   │       ├── BrandLogo.tsx         # Logo + wordmark component
│   │       ├── StatusBadge.tsx       # Animated status pill (14 states)
│   │       ├── MetricCard.tsx        # Animated metric stat card
│   │       ├── SearchBar.tsx         # Clearable search input
│   │       └── Btn.tsx               # primary / ghost / outline / danger variants
│   ├── pages/
│   │   ├── Landing.tsx               # Canvas network, hero, stats, timeline, CTA
│   │   ├── app/
│   │   │   ├── Console.tsx           # Agent console — prompt + live log stream
│   │   │   ├── Dashboard.tsx         # Operations overview
│   │   │   ├── Payments.tsx          # Payment history + escrow state
│   │   │   └── Profile.tsx           # User profile
│   │   ├── Agents.tsx                # Agent grid with search/filter
│   │   ├── AgentDetail.tsx           # Per-agent detail with sparkline + timeline
│   │   ├── Deployments.tsx           # Expandable deployment rows
│   │   ├── Transactions.tsx          # Filterable ledger with BaseScan modal
│   │   ├── Wallets.tsx               # Donut charts + budget controls
│   │   ├── Activity.tsx              # Event timeline with type filters
│   │   ├── Reports.tsx               # SVG charts + performance table
│   │   └── Settings.tsx              # Mode toggle, API config, reset
│   ├── store/
│   │   ├── sim.ts                    # Agent pipeline timeline store
│   │   ├── uiStore.ts                # Sidebar collapse, active nav
│   │   ├── walletStore.ts            # Wallet balances + budget limits
│   │   └── settingsStore.ts          # Mode, API URLs, notification prefs
│   ├── lib/
│   │   ├── locusRuntimeApi.ts        # Live run: BuildWithLocus + PayWithLocus calls
│   │   └── missionApi.ts             # Vercel AI Gateway mission planner
│   ├── hooks/
│   │   ├── useCountUp.ts             # Smooth animated number counter
│   │   ├── useSimulation.ts          # Simulation state hook
│   │   └── useWebSocket.ts           # Live WebSocket connection hook
│   ├── data/
│   │   ├── mockAgents.ts             # 3 rich agent definitions
│   │   ├── mockTransactions.ts       # Seeded transactions
│   │   ├── mockDeployments.ts        # Deployments with services + metrics
│   │   └── mockActivity.ts           # Activity timeline events
│   ├── utils/
│   │   ├── formatCurrency.ts         # USDC, USD, compact formatters
│   │   ├── formatTxHash.ts           # shortHash, explorerUrl, randHash
│   │   ├── formatDate.ts             # fmtTime, fmtDate, fmtRelative
│   │   └── cn.ts                     # cn() utility
│   └── config/
│       └── config.ts                 # Central env config
├── api/
│   ├── mission/
│   │   └── start.ts                  # Vercel serverless: AI mission planning
│   └── locus/
│       ├── build/                    # BuildWithLocus deployment trigger
│       └── checkout/                 # PayWithLocus checkout creation
├── submission/
│   └── DESIGN_PHILOSOPHY.md
├── .env.example
├── vercel.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

---

## Routes

| Path | Page |
|------|------|
| `/` | Landing page — animated Build→Deploy→Audit→Pay hero |
| `/dashboard` | Main operations console |
| `/console` | Agent console — prompt input + live log stream |
| `/agents` | Agent grid (Architect / Assessor / Escrow) |
| `/agents/:id` | Per-agent detail with sparkline + timeline |
| `/deployments` | Infrastructure overview with expandable drawers |
| `/transactions` | Fintech ledger with BaseScan modal |
| `/wallets` | Wallet balances, donut charts, budget controls |
| `/activity` | Full event timeline with group filters |
| `/reports` | Analytics with SVG bar + area charts |
| `/settings` | Mode toggle, API config, reset |
| `/*` | 404 with canvas glitch effect |

---

## Developers

1. Keerthivasan Venkitajalam
2. Swathi B Raj

---

## License

This project is licensed under the Locus Forge Proprietary License. See [LICENSE](LICENSE) for full terms.

---

## Reference Files

- [src/pages/app/Console.tsx](src/pages/app/Console.tsx)
- [src/store/sim.ts](src/store/sim.ts)
- [src/lib/locusRuntimeApi.ts](src/lib/locusRuntimeApi.ts)
- [src/lib/missionApi.ts](src/lib/missionApi.ts)
- [api/mission/start.ts](api/mission/start.ts)
- [api/locus/build/](api/locus/build/)
- [api/locus/checkout/](api/locus/checkout/)
- [src/components/dashboard/AgentGraph.tsx](src/components/dashboard/AgentGraph.tsx)
- [src/components/dashboard/CommandBar.tsx](src/components/dashboard/CommandBar.tsx)
- [src/config/config.ts](src/config/config.ts)

---

<div align="center">
  Locus Forge &nbsp;·&nbsp; Locus Paygentic Hackathon Week 2 &nbsp;·&nbsp; Team Symphony &nbsp;·&nbsp; Apr 17–22, 2026<br/>
  Built on BuildWithLocus + PayWithLocus &nbsp;·&nbsp; Deployed on Vercel + Render
</div>
