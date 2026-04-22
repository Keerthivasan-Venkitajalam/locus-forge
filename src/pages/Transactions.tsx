import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MetricCard } from "@/components/shared/MetricCard";
import { SearchBar } from "@/components/shared/SearchBar";
import { Btn } from "@/components/shared/Btn";
import { MOCK_TRANSACTIONS, type TxKind } from "@/data/mockTransactions";
import { explorerUrl } from "@/utils/formatTxHash";
import { useTransactions } from "@/hooks/useTransactions";

const KIND_CFG: Record<TxKind, { label: string; color: string; bg: string }> = {
  deployment: { label: "Deploy",  color: "#4fc3f7", bg: "rgba(79,195,247,0.1)"  },
  scan:       { label: "Scan",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  bounty:     { label: "Bounty",  color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  infra:      { label: "Infra",   color: "#8b90a0", bg: "rgba(139,144,160,0.1)" },
  refund:     { label: "Refund",  color: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
  stake:      { label: "Stake",   color: "#f0f2f5", bg: "rgba(255,255,255,0.06)"},
};

function TxModal({ tx, onClose }: { tx: any; onClose: () => void }) {
  const kind = KIND_CFG[tx.kind as TxKind] || KIND_CFG.infra;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 8 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl p-6"
        style={{ background: "#0e1015", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 40px 100px rgba(0,0,0,0.7)" }}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-0.5">Transaction Detail</div>
            <div className="font-display font-bold text-[16px]">
              ${tx.amount.toFixed(2)} {tx.currency}
            </div>
          </div>
          <button onClick={onClose} className="text-[#4a4f62] hover:text-[#8b90a0] transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="space-y-3">
          {[
            { label: "Hash",       value: tx.fullHash, mono: true, truncate: true },
            { label: "From",       value: tx.from },
            { label: "To",         value: tx.to },
            { label: "Amount",     value: `${tx.amount.toFixed(2)} ${tx.currency}` },
            { label: "Kind",       value: kind.label },
            { label: "Status",     value: tx.status },
            { label: "Block",      value: tx.block?.toLocaleString() ?? "—", mono: true },
            { label: "Gas Used",   value: tx.gasUsed?.toLocaleString() ?? "—", mono: true },
            { label: "Timestamp",  value: new Date(tx.date).toLocaleString() },
          ].map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span className="text-[10px] font-mono text-[#4a4f62] uppercase tracking-wider flex-shrink-0">{row.label}</span>
              <span className={`text-[11px] text-[#f0f2f5] text-right ${row.mono ? "font-mono" : ""} ${row.truncate ? "truncate max-w-[220px]" : ""}`}>{row.value}</span>
            </div>
          ))}
        </div>

        <a
          href={explorerUrl(tx.fullHash)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-mono text-[11px] transition-all hover:opacity-80"
          style={{ background: "rgba(79,195,247,0.08)", border: "1px solid rgba(79,195,247,0.2)", color: "#4fc3f7" }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          View on BaseScan
        </a>
      </motion.div>
    </motion.div>
  );
}

const FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Deploy", value: "deployment" },
  { label: "Bounty", value: "bounty" },
  { label: "Infra", value: "infra" },
  { label: "Scan", value: "scan" },
  { label: "Refund", value: "refund" },
];

export default function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("");
  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Fetch real transactions
  const { transactions } = useTransactions();

  // Use real transactions if available, otherwise fall back to mock
  const txList = transactions.length > 0 ? transactions : MOCK_TRANSACTIONS;

  const filtered = useMemo(() => {
    let list = txList.map((t: any) => ({
      id: t.id,
      hash: t.tx_hash?.slice(0, 6) + "…" + t.tx_hash?.slice(-4) || "—",
      fullHash: t.full_hash || t.tx_hash || "",
      from: t.from_agent_id || "—",
      to: t.to_agent_id || t.to_address || "—",
      amount: t.amount_usdc || 0,
      currency: t.currency || "USDC",
      kind: t.kind || "infra",
      status: t.status || "pending",
      date: t.timestamp || new Date().toISOString(),
      block: t.block_number,
      gasUsed: t.gas_used,
    }));

    if (kindFilter) list = list.filter((t: any) => t.kind === kindFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((t: any) =>
        t.from.toLowerCase().includes(q) ||
        t.to.toLowerCase().includes(q) ||
        t.hash.includes(q)
      );
    }
    list.sort((a: any, b: any) => sortDir === "desc" ? b.id - a.id : a.id - b.id);
    return list;
  }, [search, kindFilter, sortDir, txList]);

  const totalVol = txList.reduce((s: number, t: any) => s + (t.amount_usdc || 0), 0);
  const confirmed = txList.filter((t: any) => t.status === "confirmed").length;
  const pending = txList.filter((t: any) => t.status === "pending").length;

  return (
    <div className="p-6">
      <PageHeader
        tag="Finance / Ledger"
        title="Transaction History"
        subtitle="Complete on-chain audit trail of all agent payments and settlements."
        actions={
          <Btn variant="ghost" size="sm">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export CSV
          </Btn>
        }
      />

      <div className="grid grid-cols-4 gap-3 mb-5">
        <MetricCard label="Total Transactions" value={txList.length.toString()} color="#4fc3f7" />
        <MetricCard label="Confirmed" value={confirmed.toString()} color="#34d399" />
        <MetricCard label="Total Volume" value={`$${totalVol.toFixed(2)}`} color="#f0f2f5" />
        <MetricCard label="Pending" value={pending.toString()} color="#f59e0b" />
      </div>

      <Panel padding={false}>
        {/* Controls */}
        <div className="flex items-center gap-3 p-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by hash, from, or to…" className="flex-1 max-w-sm" />
          <div className="flex items-center gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setKindFilter(f.value)}
                className="px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all"
                style={{
                  background: kindFilter === f.value ? "rgba(79,195,247,0.1)" : "transparent",
                  color: kindFilter === f.value ? "#4fc3f7" : "#4a4f62",
                  border: `1px solid ${kindFilter === f.value ? "rgba(79,195,247,0.25)" : "transparent"}`,
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setSortDir((d) => d === "desc" ? "asc" : "desc")}
            className="flex items-center gap-1 text-[10px] font-mono text-[#4a4f62] hover:text-[#8b90a0] transition-colors"
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
              <line x1="8" y1="18" x2="21" y2="18"/>
              <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
              <line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
            {sortDir === "desc" ? "Newest" : "Oldest"}
          </button>
        </div>

        {/* Column headers */}
        <div className="grid px-4 py-2" style={{ gridTemplateColumns: "80px 1fr 1fr 80px 80px 80px 32px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          {["Hash", "From", "To", "Amount", "Kind", "Status", ""].map((h) => (
            <div key={h} className="text-[8px] font-mono text-[#4a4f62] uppercase tracking-widest">{h}</div>
          ))}
        </div>

        {/* Rows */}
        <div className="overflow-y-auto" style={{ maxHeight: 480 }}>
          <AnimatePresence initial={false}>
            {filtered.map((tx, i) => {
              const kind = KIND_CFG[tx.kind as TxKind] ?? KIND_CFG.infra;
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i < 10 ? i * 0.02 : 0 }}
                  onClick={() => setSelectedTx(tx)}
                  className="grid items-center px-4 py-2.5 cursor-pointer hover:bg-white/[0.025] transition-colors"
                  style={{ gridTemplateColumns: "80px 1fr 1fr 80px 80px 80px 32px", borderBottom: "1px solid rgba(255,255,255,0.025)" }}
                >
                  <span className="font-mono text-[10px] text-[#4a4f62]">{tx.hash}</span>
                  <span className="text-[11px] text-[#8b90a0] truncate pr-3">{tx.from}</span>
                  <span className="text-[11px] text-[#8b90a0] truncate pr-3">{tx.to}</span>
                  <span className="font-mono text-[11px] text-[#f0f2f5]">${tx.amount.toFixed(2)}</span>
                  <span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full" style={{ background: kind.bg, color: kind.color }}>
                      {kind.label}
                    </span>
                  </span>
                  <StatusBadge status={tx.status} />
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#4a4f62" strokeWidth="2" className="opacity-40">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="text-center py-12 font-mono text-[11px] text-[#4a4f62]">No transactions found</div>
          )}
        </div>

        <div className="px-4 py-2.5 text-[10px] font-mono text-[#4a4f62]" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          Showing {filtered.length} of {txList.length} transactions
        </div>
      </Panel>

      <AnimatePresence>
        {selectedTx && <TxModal tx={selectedTx} onClose={() => setSelectedTx(null)} />}
      </AnimatePresence>
    </div>
  );
}
