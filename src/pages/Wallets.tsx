import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import { MetricCard } from "@/components/shared/MetricCard";
import { useWalletStore } from "@/store/walletStore";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";
import { formatUSDC } from "@/utils/formatCurrency";
import { useAgents } from "@/hooks/useAgents";

const DEMO_TRANSACTION_LIMIT_USD = 5;

const AGENTS = [
  { key: "architect", label: "Architect Agent", role: "Build & Deploy",   color: "#4fc3f7", max: DEMO_TRANSACTION_LIMIT_USD },
  { key: "assessor",  label: "Assessor Agent",  role: "Security & Audit", color: "#f59e0b", max: DEMO_TRANSACTION_LIMIT_USD },
  { key: "escrow",    label: "Escrow Agent",    role: "Programmable Pay", color: "#34d399", max: DEMO_TRANSACTION_LIMIT_USD },
  { key: "user",      label: "User Wallet",     role: "Owner",            color: "#8b90a0", max: DEMO_TRANSACTION_LIMIT_USD },
] as const;

type AgentKey = typeof AGENTS[number]["key"];

// Circular donut chart
function Donut({ pct, color, size = 72 }: { pct: number; color: string; size?: number }) {
  const r   = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash  = (pct / 100) * circ;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${circ}`}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - dash }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
      />
      <text
        x={size / 2} y={size / 2 + 4}
        textAnchor="middle" fontSize="11"
        fontFamily="JetBrains Mono" fill={color} fontWeight="500"
      >
        {pct.toFixed(0)}%
      </text>
    </svg>
  );
}

function WalletCard({ agentKey, label, role, color, max }: { agentKey: AgentKey; label: string; role: string; color: string; max: number }) {
  // Use separate selectors to avoid object re-creation on every render
  const archBal   = useStore((s) => s.wallets.architect);
  const assessBal = useStore((s) => s.wallets.assessor);
  const escrowBal = useStore((s) => s.wallets.escrow);
  const userBal   = useStore((s) => s.wallets.user);

  const balMap: Record<AgentKey, number> = {
    architect: archBal,
    assessor:  assessBal,
    escrow:    escrowBal,
    user:      userBal,
  };
  const balance = balMap[agentKey] ?? 0;
  const animated = useCountUp(balance, 700);
  const pct = Math.min(100, (balance / max) * 100);

  return (
    <Panel>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="font-display font-semibold text-[13px] text-[#f0f2f5]">{label}</div>
          <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-wider mt-0.5">{role}</div>
        </div>
        <Donut pct={pct} color={color} />
      </div>

      <div className="font-display font-bold text-[24px] tracking-tight mb-1" style={{ color }}>
        {animated.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
      <div className="text-[10px] font-mono text-[#4a4f62]">
        USDC · of {max.toLocaleString()} cap
      </div>

      <div className="mt-4 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}80, ${color})` }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </div>
    </Panel>
  );
}

function BudgetControl({
  label, value, onChange,
}: { label: string; value: number; onChange: (n: number) => void }) {
  const totalSpent = useStore((s) => s.totalSpent);
  const [local, setLocal] = useState(value.toString());
  const safeValue = value > 0 ? value : 1;
  const pct = Math.min(100, (totalSpent / safeValue) * 100);

  return (
    <div className="py-3.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] text-[#8b90a0]">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-[#4a4f62]">${totalSpent.toFixed(2)} used</span>
          <div
            className="flex items-center gap-1 rounded-lg overflow-hidden"
            style={{ border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="px-2 py-1 text-[10px] font-mono text-[#4a4f62]">$</span>
            <input
              type="number"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              onBlur={() => {
                const n = parseFloat(local);
                if (!isNaN(n)) onChange(Math.max(0, Math.min(DEMO_TRANSACTION_LIMIT_USD, n)));
              }}
              className="w-20 bg-transparent outline-none text-[11px] font-mono text-[#f0f2f5] py-1 pr-2"
            />
          </div>
        </div>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{
            background: pct > 80
              ? "linear-gradient(90deg,#f59e0b,#f87171)"
              : "linear-gradient(90deg,#00b4d8,#34d399)",
          }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8 }}
        />
      </div>
    </div>
  );
}

export default function WalletsPage() {
  const { dailyLimit, monthlyLimit, totalSpent, setDailyLimit, setMonthlyLimit } = useWalletStore();
  const { agents, loading } = useAgents();

  const archBal   = useStore((s) => s.wallets.architect);
  const assessBal = useStore((s) => s.wallets.assessor);
  const escrowBal = useStore((s) => s.wallets.escrow);
  const userBal   = useStore((s) => s.wallets.user);
  const simSpent  = useStore((s) => s.totalSpent);
  const txs = useStore((s) => s.transactions);

  // Use real agent data if available
  const agentsList = agents.length > 0 ? agents : AGENTS.map(a => ({
    key: a.key,
    label: a.label,
    role: a.role,
    color: a.color,
    max: a.max,
    budget_cap_usdc: a.max,
  }));

  const totalHeld = archBal + assessBal + escrowBal + userBal;

  const spendBreakdown = useMemo(() => {
    const sumByKind = txs.reduce(
      (acc, tx) => {
        acc[tx.kind] = (acc[tx.kind] ?? 0) + tx.amount;
        return acc;
      },
      {} as Record<string, number>
    );

    return [
      { label: "Deployments", amount: sumByKind.deployment ?? 0, color: "#4fc3f7" },
      { label: "Infra Costs", amount: sumByKind.infra ?? 0, color: "#8b90a0" },
      { label: "Bounties", amount: sumByKind.bounty ?? 0, color: "#34d399" },
      { label: "Security Scans", amount: sumByKind.scan ?? 0, color: "#f59e0b" },
    ];
  }, [txs]);

  return (
    <div className="p-6">
      <PageHeader
        tag="Finance / Wallets"
        title="Wallet Balances"
        subtitle="USDC balances, budget caps, and spending controls across all agents."
      />

      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Total Held"      value={`$${formatUSDC(totalHeld)}`}                   color="#4fc3f7" />
        <MetricCard label="Total Spent"     value={`$${formatUSDC(simSpent)}`}                    color="#f0f2f5" />
        <MetricCard label="Daily Remaining" value={`$${formatUSDC(Math.max(0, dailyLimit - simSpent))}`} color="#34d399" />
        <MetricCard label="Escrow Reserve"  value={`$${formatUSDC(escrowBal)}`}                   color="#34d399" />
      </div>

      {/* Wallet cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {agentsList.map((a: any) => (
          <WalletCard key={a.key} agentKey={a.key} label={a.label || a.name} role={a.role} color={a.color} max={a.max || a.budget_cap_usdc || DEMO_TRANSACTION_LIMIT_USD} />
        ))}
      </div>

      {/* Budget controls + spend breakdown */}
      <div className="grid grid-cols-2 gap-4">
        <Panel>
          <PanelHeader tag="Controls" title="Budget Limits" />

          {dailyLimit > 0 && simSpent / dailyLimit > 0.8 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 p-3 rounded-xl mb-4"
              style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <span className="text-[11px] text-[#f59e0b]">Daily budget over 80% consumed</span>
            </motion.div>
          )}

          <BudgetControl label="Daily Limit"   value={dailyLimit}   onChange={setDailyLimit}   />
          <BudgetControl label="Monthly Limit" value={monthlyLimit} onChange={setMonthlyLimit} />
        </Panel>

        <Panel>
          <PanelHeader tag="Spend Breakdown" title="By Category" />
          <div className="space-y-3">
            {spendBreakdown.map((item) => {
              const pct = simSpent > 0 ? (item.amount / simSpent) * 100 : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-[11px] text-[#8b90a0]">{item.label}</span>
                    <div className="flex gap-2">
                      <span className="text-[10px] font-mono text-[#4a4f62]">{pct.toFixed(0)}%</span>
                      <span className="text-[11px] font-mono" style={{ color: item.color }}>${item.amount.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: item.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
