import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { SearchBar } from "@/components/shared/SearchBar";
import { Panel } from "@/components/shared/Panel";
import { MetricCard } from "@/components/shared/MetricCard";
import { MOCK_AGENTS, type MockAgent } from "@/data/mockAgents";
import { useStore } from "@/store/sim";
import { formatUSDC } from "@/utils/formatCurrency";
import { cn } from "@/lib/utils";

const AGENT_ICONS: Record<string, React.ReactNode> = {
  architect: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="2" width="9" height="9" rx="2"/><rect x="13" y="2" width="9" height="9" rx="2"/>
      <rect x="2" y="13" width="9" height="9" rx="2"/><rect x="13" y="13" width="9" height="9" rx="2"/>
    </svg>
  ),
  assessor: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  escrow: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
};

function AgentCard({ agent }: { agent: MockAgent }) {
  const navigate = useNavigate();
  const liveState = useStore((s) => s.agents[agent.key]);
  const liveWallet = useStore((s) => s.wallets[agent.key]);
  const status = liveState === "active" ? "active" : liveState === "error" ? "error" : "idle";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: `0 0 40px ${agent.color}14` }}
      onClick={() => navigate(`/agents/${agent.key}`)}
      className="relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300 p-5"
      style={{
        background: "rgba(14,16,21,0.85)",
        border: `1px solid ${status === "active" ? agent.color + "25" : "rgba(255,255,255,0.06)"}`,
      }}
    >
      {/* Color accent top edge */}
      <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: `linear-gradient(90deg, transparent, ${agent.color}60, transparent)` }} />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: status === "active" ? `${agent.color}15` : "rgba(255,255,255,0.04)",
              border: `1px solid ${status === "active" ? agent.color + "30" : "rgba(255,255,255,0.07)"}`,
              color: status === "active" ? agent.color : "#4a4f62",
            }}
          >
            {AGENT_ICONS[agent.key]}
          </div>
          <div>
            <div className="font-display font-semibold text-[14px] text-[#f0f2f5]">{agent.name}</div>
            <div className="text-[10px] font-mono text-[#4a4f62] uppercase tracking-wider mt-0.5">{agent.role}</div>
          </div>
        </div>
        <StatusBadge status={status} pulse={status === "active"} />
      </div>

      <p className="text-[11px] text-[#4a4f62] leading-relaxed mb-4 line-clamp-2">{agent.description}</p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          { label: "Wallet", value: `${formatUSDC(liveWallet)} USDC`, color: agent.color },
          { label: "Tasks Done", value: agent.tasksCompleted.toString(), color: "#f0f2f5" },
          { label: "Uptime", value: agent.uptime, color: "#34d399" },
          { label: "Region", value: agent.region, color: "#8b90a0" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
            <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-wider mb-1">{stat.label}</div>
            <div className="font-mono text-[11px] font-medium truncate" style={{ color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Current task */}
      <div className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
        <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-wider mb-1">Current Task</div>
        <div className="text-[11px] text-[#8b90a0]">{agent.activeTask}</div>
      </div>

      {/* Hover arrow */}
      <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#4a4f62]">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </div>
    </motion.div>
  );
}

export default function AgentsPage() {
  const [search, setSearch] = useState("");
  const filtered = MOCK_AGENTS.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.role.toLowerCase().includes(search.toLowerCase())
  );
  const tasksCompleted = MOCK_AGENTS.reduce((sum, agent) => sum + agent.tasksCompleted, 0);
  const avgUptime = MOCK_AGENTS.length > 0
    ? (MOCK_AGENTS.reduce((sum, agent) => sum + agent.uptimePct, 0) / MOCK_AGENTS.length).toFixed(2)
    : "0.00";

  const liveAgents = useStore((s) => s.agents);
  const activeCount = Object.values(liveAgents).filter((v) => v === "active").length;

  return (
    <div className="p-6">
      <PageHeader
        tag="Agent Registry"
        title="Autonomous Agents"
        subtitle="View and manage all deployed agents in the Locus Forge network."
        actions={
          <SearchBar value={search} onChange={setSearch} placeholder="Search agents…" className="w-52" />
        }
      />

      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Total Agents" value={MOCK_AGENTS.length.toString()} color="#4fc3f7" />
        <MetricCard label="Currently Active" value={activeCount.toString()} color="#34d399" />
        <MetricCard label="Tasks Completed" value={tasksCompleted.toString()} color="#f0f2f5" />
        <MetricCard label="Network Uptime" value={`${avgUptime}%`} color="#34d399" />
      </div>

      {/* Agent cards */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map((agent) => (
          <AgentCard key={agent.key} agent={agent} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[#4a4f62] font-mono text-[12px]">
          No agents matching "{search}"
        </div>
      )}
    </div>
  );
}
