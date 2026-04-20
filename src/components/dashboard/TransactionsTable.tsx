import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/sim";

const KIND_CONFIG = {
  deployment: { label: "Deploy", color: "#4fc3f7", bg: "rgba(79,195,247,0.08)" },
  scan:       { label: "Scan",   color: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
  bounty:     { label: "Bounty", color: "#34d399", bg: "rgba(52,211,153,0.08)" },
  infra:      { label: "Infra",  color: "#8b90a0", bg: "rgba(139,144,160,0.08)" },
} as const;

const STATUS_CONFIG = {
  pending:   { label: "Pending",   color: "#f59e0b" },
  confirmed: { label: "Confirmed", color: "#34d399" },
  failed:    { label: "Failed",    color: "#f87171" },
} as const;

export function TransactionsTable() {
  const transactions = useStore((s) => s.transactions);
  const newTxId = useStore((s) => s.newTxId);

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "rgba(14,16,21,0.8)",
        border: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
      >
        <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase">
          Transaction Ledger
        </div>
        <div className="text-[10px] font-mono text-[#4a4f62]">
          {transactions.length} records
        </div>
      </div>

      {/* Column headers */}
      <div
        className="grid px-5 py-2"
        style={{
          gridTemplateColumns: "80px 1fr 1fr 80px 70px 80px",
          borderBottom: "1px solid rgba(255,255,255,0.03)",
        }}
      >
        {["Hash", "From", "To", "Amount", "Kind", "Status"].map((h) => (
          <div key={h} className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest">
            {h}
          </div>
        ))}
      </div>

      {/* Rows */}
      <div className="overflow-y-auto" style={{ maxHeight: 240 }}>
        <AnimatePresence initial={false}>
          {transactions.slice(0, 20).map((tx) => {
            const kind = KIND_CONFIG[tx.kind] ?? KIND_CONFIG.infra;
            const status = STATUS_CONFIG[tx.status] ?? STATUS_CONFIG.pending;
            const isNew = tx.id === newTxId;

            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: -12, backgroundColor: "rgba(0,229,255,0.06)" }}
                animate={{ opacity: 1, y: 0, backgroundColor: isNew ? "rgba(0,229,255,0.04)" : "rgba(0,0,0,0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="grid px-5 py-2.5 hover:bg-white/[0.02] transition-colors border-b border-white/[0.02]"
                style={{ gridTemplateColumns: "80px 1fr 1fr 80px 70px 80px" }}
              >
                {/* Hash */}
                <span className="font-mono text-[10px] text-[#4a4f62]">{tx.hash}</span>

                {/* From */}
                <span className="text-[11px] text-[#8b90a0] truncate pr-2">{tx.from}</span>

                {/* To */}
                <span className="text-[11px] text-[#8b90a0] truncate pr-2">{tx.to}</span>

                {/* Amount */}
                <span className="font-mono text-[11px] text-[#f0f2f5]">
                  ${tx.amount.toFixed(2)}
                </span>

                {/* Kind */}
                <div>
                  <span
                    className="text-[9px] font-mono px-2 py-0.5 rounded-full"
                    style={{ background: kind.bg, color: kind.color }}
                  >
                    {kind.label}
                  </span>
                </div>

                {/* Status */}
                <div className="flex items-center gap-1">
                  <div
                    className="w-1 h-1 rounded-full"
                    style={{ background: status.color }}
                  />
                  <span className="text-[10px] font-mono" style={{ color: status.color }}>
                    {status.label}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
