import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CommandBar } from "@/components/dashboard/CommandBar";
import { AgentGraph } from "@/components/dashboard/AgentGraph";
import { AgentCards } from "@/components/dashboard/AgentCards";
import { IntelligencePanel } from "@/components/dashboard/IntelligencePanel";
import { TransactionsTable } from "@/components/dashboard/TransactionsTable";
import { DeploymentsPanel } from "@/components/dashboard/DeploymentsPanel";
import { CompletionModal } from "@/components/dashboard/CompletionModal";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";

function DashTopBar() {
  const running   = useStore((s) => s.running);
  const totalSpent = useStore((s) => s.totalSpent);
  const userWallet = useStore((s) => s.wallets.user);
  const animSpent  = useCountUp(totalSpent, 600);
  const animUser   = useCountUp(userWallet, 600);

  return (
    <div
      className="flex items-center justify-between px-5 py-2.5 flex-shrink-0"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
    >
      <div className="flex items-center gap-4">
        {running && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1 rounded-full"
            style={{ background: "rgba(0,180,216,0.08)", border: "1px solid rgba(0,180,216,0.2)" }}
          >
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-[#00b4d8]"
            />
            <span className="text-[10px] font-mono text-[#00b4d8]">Agents Running</span>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-6 text-[10px] font-mono">
        <div className="flex items-center gap-1.5">
          <span className="text-[#4a4f62]">Spent</span>
          <span className="text-[#f0f2f5]">${animSpent.toFixed(2)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[#4a4f62]">Wallet</span>
          <span className="text-[#34d399]">${animUser.toFixed(2)}</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/agents"       className="text-[#4a4f62] hover:text-[#8b90a0] transition-colors">Agents</Link>
          <Link to="/transactions" className="text-[#4a4f62] hover:text-[#8b90a0] transition-colors">Ledger</Link>
          <Link to="/reports"      className="text-[#4a4f62] hover:text-[#8b90a0] transition-colors">Reports</Link>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 44px)", background: "#0a0b0e", overflow: "hidden" }}>
      <DashTopBar />

      <div className="flex flex-1 min-h-0 gap-3 p-3 overflow-hidden">
        {/* Central canvas */}
        <div className="flex flex-col flex-1 min-w-0 gap-3 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <CommandBar />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
            <AgentGraph />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
            <AgentCards />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}
            className="grid gap-3"
            style={{ gridTemplateColumns: "1fr 260px" }}
          >
            <TransactionsTable />
            <DeploymentsPanel />
          </motion.div>
          {/* Bottom spacer so content isn't flush at the edge */}
          <div className="h-4 flex-shrink-0" />
        </div>

        {/* Right intelligence panel */}
        <motion.div
          initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.15 }}
          className="flex-shrink-0 overflow-y-auto"
          style={{ width: 264 }}
        >
          <IntelligencePanel />
        </motion.div>
      </div>

      <CompletionModal />
    </div>
  );
}
