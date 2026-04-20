import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MOCK_PAYMENT_HISTORY } from "@/data/mockData";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";

const WALLETS_DEF = [
  { key: "architect" as const, label: "Architect Agent",  role: "Build & Deploy",   color: "#38bdf8", max: 5000   },
  { key: "assessor"  as const, label: "Assessor Agent",   role: "Security & Audit", color: "#fbbf24", max: 2000   },
  { key: "escrow"    as const, label: "Escrow Agent",     role: "Programmable Pay", color: "#34d399", max: 100000 },
  { key: "user"      as const, label: "Your Wallet",      role: "Owner",            color: "#6366f1", max: 50000  },
];

const KIND_STYLE: Record<string, { bg: string; color: string }> = {
  Deployment: { bg: "rgba(59,130,246,0.1)",  color: "#60a5fa" },
  Bounty:     { bg: "rgba(52,211,153,0.1)",  color: "#34d399" },
  Infra:      { bg: "rgba(148,163,184,0.1)", color: "#94a3b8" },
  Scan:       { bg: "rgba(251,191,36,0.1)",  color: "#fbbf24" },
  Refund:     { bg: "rgba(167,139,250,0.1)", color: "#a78bfa" },
  Stake:      { bg: "rgba(255,255,255,0.06)","color": "#e2e8f0" },
};

const STATUS_STYLE: Record<string, string> = {
  confirmed: "badge-green",
  pending:   "badge-amber",
  failed:    "badge-red",
};

function WalletCard({ def }: { def: typeof WALLETS_DEF[0] }) {
  const balance = useStore((s) => s.wallets[def.key]) ?? 0;
  const animated = useCountUp(balance, 700);
  const pct = Math.min(100, (balance / def.max) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="font-display font-semibold text-[13px] text-white">{def.label}</div>
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mt-0.5">{def.role}</div>
        </div>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${def.color}15`, border: `1px solid ${def.color}30` }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={def.color} strokeWidth="2">
            <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
        </div>
      </div>

      <div className="font-display font-bold text-[22px] mb-0.5" style={{ color: def.color }}>
        {animated.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
      <div className="text-[11px] font-mono text-[var(--t3)] mb-3">USDC · of {def.max.toLocaleString()} cap</div>

      <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--bg3)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: def.color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[10px] font-mono text-[var(--t3)]">
        <span>{pct.toFixed(1)}% of cap</span>
        <span>{def.max.toLocaleString()} USDC max</span>
      </div>
    </motion.div>
  );
}

export default function PaymentsPage() {
  const totalSpent = useStore((s) => s.totalSpent);
  const arch = useStore((s) => s.wallets.architect);
  const assess = useStore((s) => s.wallets.assessor);
  const escrow = useStore((s) => s.wallets.escrow);
  const user = useStore((s) => s.wallets.user);
  const total = arch + assess + escrow + user;

  return (
    <div className="p-6 max-w-[1100px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-[22px] text-white mb-1">Payments</h1>
          <p className="text-[13px] text-[var(--t2)]">Wallet balances, escrow status, and payment history.</p>
        </div>
        <Link to="/transactions" className="btn btn-ghost">
          View full ledger →
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Held",     value: `$${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, color: "#38bdf8" },
          { label: "Total Spent",    value: `$${totalSpent.toFixed(2)}`,  color: "var(--t0)" },
          { label: "Escrow Reserve", value: `$${escrow.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, color: "#34d399" },
          { label: "Budget Used",    value: `${((totalSpent / 500) * 100).toFixed(1)}%`,                        color: "#f59e0b" },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-2">{s.label}</div>
            <div className="font-display font-bold text-[20px]" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Wallet cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {WALLETS_DEF.map((def) => <WalletCard key={def.key} def={def} />)}
      </div>

      {/* Payment history table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--b1)" }}>
          <div>
            <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-0.5">History</div>
            <h3 className="font-display font-semibold text-[14px]">Payment History</h3>
          </div>
          <span className="text-[11px] text-[var(--t2)]">{MOCK_PAYMENT_HISTORY.length} transactions</span>
        </div>

        <div className="grid px-5 py-2" style={{ gridTemplateColumns: "80px 1fr 1fr 80px 80px 90px", borderBottom: "1px solid var(--b0)" }}>
          {["Hash", "From", "To", "Amount", "Kind", "Status"].map((h) => (
            <div key={h} className="text-[9px] font-mono text-[var(--t3)] uppercase tracking-wider">{h}</div>
          ))}
        </div>

        {MOCK_PAYMENT_HISTORY.map((tx, i) => {
          const kind = KIND_STYLE[tx.kind] ?? KIND_STYLE.Infra;
          return (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="grid items-center px-5 py-2.5 hover:bg-white/[0.02] transition-colors"
              style={{ gridTemplateColumns: "80px 1fr 1fr 80px 80px 90px", borderBottom: "1px solid var(--b0)" }}
            >
              <span className="font-mono text-[10px] text-[var(--t3)]">{tx.hash}</span>
              <span className="text-[12px] text-[var(--t1)] truncate pr-3">{tx.from}</span>
              <span className="text-[12px] text-[var(--t1)] truncate pr-3">{tx.to}</span>
              <span className="font-mono text-[12px] text-[var(--t0)]">${tx.amount.toFixed(2)}</span>
              <span className="badge text-[9px]" style={{ background: kind.bg, color: kind.color, border: "none" }}>
                {tx.kind}
              </span>
              <span className={`badge ${STATUS_STYLE[tx.status] ?? "badge-gray"} text-[9px] w-fit`}>{tx.status}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
