import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";

const AGENT_COLORS: Record<string, string> = {
  architect: "#4fc3f7",
  assessor: "#f59e0b",
  escrow: "#34d399",
  system: "#8b90a0",
};

const TONE_COLORS: Record<string, string> = {
  primary: "#4fc3f7",
  warning: "#f59e0b",
  success: "#34d399",
  muted: "#4a4f62",
  danger: "#f87171",
};

function LogLine({ entry }: { entry: { id: number; time: string; agent: string; message: string; tone: string } }) {
  const agentColor = AGENT_COLORS[entry.agent] ?? "#8b90a0";
  const toneColor = TONE_COLORS[entry.tone] ?? "#8b90a0";

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-start gap-2.5 py-1.5 border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors rounded px-1"
    >
      <span className="font-mono text-[10px] text-[#4a4f62] flex-shrink-0 pt-px">{entry.time}</span>
      <span
        className="text-[10px] font-mono font-medium flex-shrink-0 pt-px capitalize"
        style={{ color: agentColor }}
      >
        [{entry.agent}]
      </span>
      <span className="text-[11px] leading-snug" style={{ color: toneColor }}>
        {entry.message}
      </span>
    </motion.div>
  );
}

function WalletRow({ label, value, color }: { label: string; value: number; color: string }) {
  const animated = useCountUp(value, 700);
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.04]">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
        <span className="text-[12px] text-[#8b90a0]">{label}</span>
      </div>
      <span className="font-mono text-[12px]" style={{ color }}>
        {animated.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
    </div>
  );
}

export function IntelligencePanel() {
  const logs = useStore((s) => s.logs);
  const wallets = useStore((s) => s.wallets);
  const totalSpent = useStore((s) => s.totalSpent);
  const dailyBudget = useStore((s) => s.dailyBudget);
  const animSpent = useCountUp(totalSpent, 600);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs.length]);

  const safeBudget = dailyBudget > 0 ? dailyBudget : 1;
  const spentPct = Math.min(100, (totalSpent / safeBudget) * 100);

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Wallet State */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: "rgba(14,16,21,0.8)",
          border: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase mb-4">
          Wallet State
        </div>

        <WalletRow label="Architect Agent" value={wallets.architect} color="#4fc3f7" />
        <WalletRow label="Assessor Agent" value={wallets.assessor} color="#f59e0b" />
        <WalletRow label="Escrow Agent" value={wallets.escrow} color="#34d399" />
        <WalletRow label="User Wallet" value={wallets.user} color="#8b90a0" />

        {/* Budget bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-[#4a4f62] uppercase tracking-wider">Daily Budget Used</span>
            <span className="text-[10px] font-mono text-[#8b90a0]">
              ${animSpent.toFixed(2)} / ${dailyBudget}
            </span>
          </div>
          <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{
                background: spentPct > 80
                  ? "linear-gradient(90deg, #f59e0b, #f87171)"
                  : "linear-gradient(90deg, #00b4d8, #34d399)",
              }}
              animate={{ width: `${spentPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      {/* Activity Log */}
      <div
        className="flex-1 rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: "rgba(14,16,21,0.8)",
          border: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(16px)",
          minHeight: 0,
        }}
      >
        <div className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
        >
          <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase">
            Activity Log
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#34d399] blink" />
            <span className="text-[10px] font-mono text-[#4a4f62]">Live</span>
          </div>
        </div>

        <div
          ref={logRef}
          className="flex-1 overflow-y-auto px-4 py-3 space-y-px"
          style={{ minHeight: 0 }}
        >
          <AnimatePresence initial={false}>
            {logs.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[11px] text-[#4a4f62] font-mono text-center py-8"
              >
                Awaiting agent activity…
              </motion.div>
            )}
            {logs.map((entry) => (
              <LogLine key={entry.id} entry={entry} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
