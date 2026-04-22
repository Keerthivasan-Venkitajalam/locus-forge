import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MOCK_STATS, MOCK_RECENT_BUILDS, MOCK_ACTIVITY_FEED,
  MOCK_AGENTS_LIST, SPEND_TREND, DEPLOY_TREND,
} from "@/data/mockData";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";
import { useAgents } from "@/hooks/useAgents";
import { useTransactions } from "@/hooks/useTransactions";
import { useDeployments } from "@/hooks/useDeployments";
import { useActivity } from "@/hooks/useActivity";

// Mini sparkline
function Sparkline({ data, color, h = 36 }: { data: number[]; color: string; h?: number }) {
  if (data.length < 2) {
    return null;
  }

  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const w = 120;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h * 0.9}`);
  const area = `0,${h} ${pts.join(" ")} ${w},${h}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline points={area} fill={`url(#sg-${color.replace("#", "")})`} stroke="none"/>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// Stat card
function StatCard({ label, value, delta, deltaUp, color, spark, numeric = false }:
  { label: string; value: string | number; delta?: string; deltaUp?: boolean; color: string; spark?: number[]; numeric?: boolean }) {
  const numVal = typeof value === "number" ? value : parseFloat(String(value));
  const anim = useCountUp(numeric ? numVal : 0, 1000);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 flex flex-col justify-between"
      style={{ minHeight: 110 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-mono text-[var(--t2)] uppercase tracking-wider mb-2">{label}</div>
          <div className="font-display font-bold text-[24px] leading-none" style={{ color }}>
            {numeric ? anim.toFixed(1) : value}
          </div>
          {delta && (
            <div className={`text-[11px] mt-1.5 font-medium ${deltaUp ? "text-[#10b981]" : "text-[#ef4444]"}`}>
              {deltaUp ? "↑" : "↓"} {delta}
            </div>
          )}
        </div>
        {spark && (
          <div className="opacity-80">
            <Sparkline data={spark} color={color} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

const BUILD_STATUS_STYLE: Record<string, { dot: string; text: string; badge: string }> = {
  live:    { dot: "dot-live",  text: "text-[#10b981]", badge: "badge-green"  },
  failed:  { dot: "dot-error", text: "text-[#ef4444]", badge: "badge-red"    },
  pending: { dot: "dot-warn",  text: "text-[#f59e0b]", badge: "badge-amber"  },
};

const ENV_BADGE: Record<string, string> = {
  prod: "badge-blue", staging: "badge-amber", preview: "badge-gray",
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"builds" | "activity">("builds");
  const liveAgents = useStore((s) => s.agents);
  const wallets = useStore((s) => s.wallets);
  const totalSpent = useStore((s) => s.totalSpent);
  const dailyBudget = useStore((s) => s.dailyBudget);
  
  // Fetch real data
  const { agents, loading: agentsLoading } = useAgents();
  const { deployments, loading: deploymentsLoading } = useDeployments();
  const { transactions, loading: transactionsLoading } = useTransactions();
  const { events, loading: eventsLoading } = useActivity();

  const activeCount = Object.values(liveAgents).filter((v) => v === "active").length;
  
  // Use real deployments if available, otherwise fall back to mock
  const recentBuilds = deployments.length > 0 ? deployments.slice(0, 8) : MOCK_RECENT_BUILDS;
  const successfulBuilds = recentBuilds.filter((b: any) => b.status === "live").length;
  const successRate = recentBuilds.length > 0
    ? ((successfulBuilds / recentBuilds.length) * 100).toFixed(1)
    : "0.0";
  const spentPct = dailyBudget > 0 ? Math.min(100, (totalSpent / dailyBudget) * 100) : 0;

  // Use real agents if available, otherwise fall back to mock
  const agentsList = agents.length > 0 ? agents : MOCK_AGENTS_LIST;
  const activityFeed = events.length > 0 ? events : MOCK_ACTIVITY_FEED;

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-[22px] text-white mb-1">Dashboard</h1>
          <p className="text-[13px] text-[var(--t2)]">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            {activeCount > 0 && (
              <span className="ml-3 badge badge-blue animate-pulse">{activeCount} agent{activeCount > 1 ? "s" : ""} running</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/console" className="btn btn-primary">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
            Open Console
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Deployments (Today)"  value={successfulBuilds} color="#38bdf8" spark={DEPLOY_TREND} />
        <StatCard label="Success Rate"         value={`${successRate}%`} color="#10b981" />
        <StatCard label="Avg Deploy Time"      value={`${MOCK_STATS.avgDeployTime}s`} color="#a78bfa" />
        <StatCard label="Budget Used (Today)"  value={`${spentPct.toFixed(1)}%`} color="#f59e0b" delta={`$${totalSpent.toFixed(2)} of $${dailyBudget.toFixed(2)}`} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Left: agent panels + builds */}
        <div className="col-span-2 space-y-4">
          {/* Agent status row */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-[14px]">Agent Status</h2>
              <Link to="/agents" className="text-[11px] text-[var(--t2)] hover:text-[var(--t0)] transition-colors">View all →</Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {agentsList.map((agent: any) => {
                const liveState = liveAgents[agent.key as keyof typeof liveAgents];
                const isActive = liveState === "active";
                const agentColor = agent.color || "#38bdf8";
                return (
                  <Link
                    key={agent.key || agent.id}
                    to={`/agents/${agent.key || agent.id}`}
                    className="rounded-xl p-3.5 flex flex-col gap-3 transition-all hover:border-opacity-50 hover:-translate-y-0.5"
                    style={{
                      background: isActive ? `${agentColor}0f` : "var(--bg2)",
                      border: `1px solid ${isActive ? `${agentColor}30` : "var(--b1)"}`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? "dot-live" : "dot-idle"}`} />
                        <span className="text-[11px] font-mono text-[var(--t2)]">{isActive ? "Active" : "Idle"}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[var(--t3)]">{agent.version || "v1.0"}</span>
                    </div>
                    <div>
                      <div className="font-display font-semibold text-[13px] text-white">{agent.name}</div>
                      <div className="text-[10px] text-[var(--t2)] mt-0.5">{agent.role}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] font-semibold" style={{ color: agentColor }}>
                        ${(agent.wallet || agent.budget_cap_usdc || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-[10px] text-[var(--t3)]">USDC</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Builds + Activity tabs */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-1 px-4 pt-4">
              {(["builds", "activity"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all capitalize"
                  style={{
                    background: activeTab === tab ? "var(--b1)" : "transparent",
                    color: activeTab === tab ? "var(--t0)" : "var(--t2)",
                  }}
                >
                  {tab === "builds" ? "Recent Builds" : "Activity Feed"}
                </button>
              ))}
              <div className="flex-1" />
              <Link to={activeTab === "builds" ? "/deployments" : "/activity"}
                className="text-[11px] text-[var(--t2)] hover:text-[var(--t0)] transition-colors pb-1">
                View all →
              </Link>
            </div>

            <div className="p-4 pt-3">
              {activeTab === "builds" ? (
                <div className="space-y-1">
                  {recentBuilds.map((b: any, i: number) => {
                    const status = b.status || "pending";
                    const s = BUILD_STATUS_STYLE[status] || BUILD_STATUS_STYLE.pending;
                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/[0.025] transition-colors cursor-pointer"
                      >
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.dot}`} />
                        <span className="font-mono text-[12px] text-[var(--t0)] flex-1 truncate">{b.name || b.prompt?.slice(0, 30)}</span>
                        <span className={`badge ${ENV_BADGE[b.environment] || "badge-blue"}`}>{b.environment || "prod"}</span>
                        <span className="font-mono text-[11px] text-[var(--t2)] w-12 text-right">{b.commit_hash?.slice(0, 6) || "—"}</span>
                        <span className="font-mono text-[11px] text-[var(--t0)] w-14 text-right">${(b.monthly_cost_usdc || 0).toFixed(2)}</span>
                        <span className="text-[11px] text-[var(--t3)] w-16 text-right">{b.deployed_at ? "live" : "—"}</span>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-1">
                  {activityFeed.slice(0, 8).map((ev: any, i: number) => (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/[0.025] transition-colors"
                    >
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ background: ev.color || "#38bdf8" }} />
                      <div className="flex-1 min-w-0">
                        <span className="text-[12px] text-[var(--t0)] leading-snug">{ev.title || ev.msg}</span>
                      </div>
                      <div className="text-[10px] font-mono text-[var(--t3)] flex-shrink-0">{ev.time || new Date(ev.timestamp).toLocaleTimeString()}</div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar widgets */}
        <div className="space-y-4">
          {/* Spend chart */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-[13px]">Spend Trend</h3>
              <span className="font-mono text-[11px] text-[#10b981]">Demo cap $5.00</span>
            </div>
            <div className="mb-2">
              <span className="font-display font-bold text-[22px]">${totalSpent.toFixed(2)}</span>
              <span className="text-[11px] text-[var(--t2)] ml-2">of ${dailyBudget.toFixed(2)} daily</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden mb-3" style={{ background: "var(--bg3)" }}>
              <motion.div className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg,#3b82f6,#6366f1)" }}
                initial={{ width: 0 }}
                animate={{ width: `${spentPct}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </div>
            <Sparkline data={SPEND_TREND} color="#3b82f6" h={48} />
            <div className="flex justify-between mt-1 text-[9px] font-mono text-[var(--t3)]">
              <span>30d ago</span><span>Today</span>
            </div>
          </div>

          {/* Quick actions */}
          <div className="card p-4">
            <h3 className="font-display font-semibold text-[13px] mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: "New deployment",   path: "/console",       color: "#3b82f6" },
                { label: "View agents",      path: "/agents",        color: "#38bdf8" },
                { label: "Check ledger",     path: "/transactions",  color: "#10b981" },
                { label: "View reports",     path: "/reports",       color: "#a78bfa" },
                { label: "Architecture",     path: "/architecture",  color: "#f59e0b" },
              ].map((action) => (
                <Link
                  key={action.path}
                  to={action.path}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg hover:bg-white/[0.04] transition-colors"
                >
                  <div className="w-1 h-4 rounded-full flex-shrink-0" style={{ background: action.color }} />
                  <span className="text-[12px] text-[var(--t1)] hover:text-[var(--t0)] transition-colors">{action.label}</span>
                  <svg className="ml-auto" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </Link>
              ))}
            </div>
          </div>

          {/* Wallet snapshot */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-[13px]">Wallets</h3>
              <Link to="/payments" className="text-[11px] text-[var(--t2)] hover:text-[var(--t0)] transition-colors">Manage →</Link>
            </div>
            <div className="space-y-2.5">
              {agentsList.map((agent: any) => (
                <div key={agent.key || agent.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: agent.color || "#38bdf8" }} />
                    <span className="text-[12px] text-[var(--t1)]">{agent.name}</span>
                  </div>
                  <span className="font-mono text-[11px]" style={{ color: agent.color || "#38bdf8" }}>
                    ${(agent.budget_cap_usdc || agent.wallet || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
