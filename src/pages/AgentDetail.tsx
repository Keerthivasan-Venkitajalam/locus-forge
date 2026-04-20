import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MetricCard } from "@/components/shared/MetricCard";
import { Btn } from "@/components/shared/Btn";
import { getAgent, type AgentKey } from "@/data/mockAgents";
import { useStore } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";
import { formatUSDC } from "@/utils/formatCurrency";

const EVENT_ICONS: Record<string, React.ReactNode> = {
  deploy:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>,
  audit:   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  payment: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  error:   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  info:    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

const EVENT_COLORS: Record<string, string> = {
  deploy:  "#4fc3f7",
  audit:   "#f59e0b",
  payment: "#34d399",
  error:   "#f87171",
  info:    "#8b90a0",
};

// Mini sparkline SVG
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 120, h = 32;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <polyline points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill={`${color}15`} stroke="none" />
    </svg>
  );
}

export default function AgentDetailPage() {
  const { key } = useParams<{ key: string }>();
  const navigate = useNavigate();
  const agent = getAgent((key ?? "architect") as AgentKey);

  const liveState = useStore((s) => s.agents[agent.key]);
  const liveWallet = useStore((s) => s.wallets[agent.key]);
  const animWallet = useCountUp(liveWallet, 700);
  const status = liveState === "active" ? "active" : liveState === "error" ? "error" : "idle";

  const sparkValues = [120, 145, 132, 168, 155, 192, 178, 210, 198, 230, 215, 248];

  return (
    <div className="p-6">
      <PageHeader
        tag={`Agent / ${agent.key}`}
        title={agent.name}
        subtitle={agent.description}
        actions={
          <div className="flex items-center gap-2">
            <Btn variant="ghost" size="sm" onClick={() => navigate("/agents")}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              All Agents
            </Btn>
            <StatusBadge status={status} size="md" pulse={status === "active"} />
          </div>
        }
      />

      <div className="grid grid-cols-[2fr_1fr] gap-4">
        {/* Left column */}
        <div className="space-y-4">
          {/* Metrics row */}
          <div className="grid grid-cols-4 gap-3">
            {agent.metrics.map((m, i) => (
              <MetricCard
                key={m.label}
                label={m.label}
                value={m.value}
                delta={m.delta}
                up={m.up}
                color={agent.color}
                delay={i * 0.05}
              />
            ))}
          </div>

          {/* Wallet + Sparkline */}
          <Panel>
            <PanelHeader tag="Wallet" title="Balance Overview" />
            <div className="flex items-end justify-between">
              <div>
                <div className="font-display font-bold text-[32px] tracking-tight" style={{ color: agent.color }}>
                  {animWallet.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] font-mono text-[#4a4f62] mt-0.5">USDC · Locus L2</div>
              </div>
              <div>
                <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-wider mb-1">30-day activity</div>
                <Sparkline values={sparkValues} color={agent.color} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { label: "Network", value: agent.network },
                { label: "Version", value: agent.version },
                { label: "Region", value: agent.region },
              ].map((item) => (
                <div key={item.label} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-wider mb-1">{item.label}</div>
                  <div className="font-mono text-[11px] text-[#8b90a0]">{item.value}</div>
                </div>
              ))}
            </div>
          </Panel>

          {/* Capabilities */}
          <Panel>
            <PanelHeader tag="Capabilities" title="Supported Operations" />
            <div className="grid grid-cols-2 gap-2">
              {agent.capabilities.map((cap) => (
                <div key={cap} className="flex items-center gap-2 py-2 px-3 rounded-lg" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: agent.color }} />
                  <span className="text-[11px] text-[#8b90a0]">{cap}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Uptime */}
          <Panel>
            <PanelHeader tag="Availability" title="Uptime" />
            <div className="font-display font-bold text-[28px] text-[#34d399] mb-1">{agent.uptime}</div>
            <div className="text-[10px] font-mono text-[#4a4f62] mb-3">Last 30 days</div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg,#34d399,#059669)" }}
                initial={{ width: 0 }}
                animate={{ width: `${agent.uptimePct}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              />
            </div>
            <div className="mt-3 text-[10px] font-mono text-[#4a4f62]">
              Last seen <span className="text-[#8b90a0]">{agent.lastSeen}</span>
            </div>
          </Panel>

          {/* Recent Events / Timeline */}
          <Panel padding={false}>
            <div className="p-4 pb-0">
              <PanelHeader tag="Timeline" title="Recent Events" />
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
              {agent.recentEvents.map((ev, i) => {
                const color = EVENT_COLORS[ev.type] ?? "#8b90a0";
                const icon = EVENT_ICONS[ev.type];
                return (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-3 px-4 py-3 border-b hover:bg-white/[0.015] transition-colors"
                    style={{ borderColor: "rgba(255,255,255,0.03)" }}
                  >
                    <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5" style={{ background: `${color}15`, color }}>
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] text-[#f0f2f5] leading-snug">{ev.message}</div>
                      {ev.detail && <div className="text-[10px] font-mono text-[#4a4f62] mt-0.5 truncate">{ev.detail}</div>}
                    </div>
                    <div className="text-[9px] font-mono text-[#4a4f62] flex-shrink-0 pt-0.5">{ev.time}</div>
                  </motion.div>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
