import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { SearchBar } from "@/components/shared/SearchBar";
import { MOCK_ACTIVITY, type ActivityType } from "@/data/mockActivity";
import { cn } from "@/lib/utils";
import { useActivity } from "@/hooks/useActivity";

const TYPE_CFG: Record<ActivityType, { color: string; bg: string; icon: React.ReactNode }> = {
  deploy: {
    color: "#4fc3f7", bg: "rgba(79,195,247,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
  },
  audit: {
    color: "#f59e0b", bg: "rgba(245,158,11,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  },
  payment: {
    color: "#34d399", bg: "rgba(52,211,153,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  },
  error: {
    color: "#f87171", bg: "rgba(248,113,113,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  },
  info: {
    color: "#8b90a0", bg: "rgba(139,144,160,0.08)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  },
  warning: {
    color: "#f59e0b", bg: "rgba(245,158,11,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg>,
  },
  wallet: {
    color: "#a78bfa", bg: "rgba(167,139,250,0.1)",
    icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 12V22H4V12"/><path d="M22 7H2v5h20V7z"/></svg>,
  },
};

const AGENT_COLORS: Record<string, string> = {
  architect: "#4fc3f7",
  assessor: "#f59e0b",
  escrow: "#34d399",
  system: "#8b90a0",
};

const FILTER_TABS = [
  { label: "All", value: "" },
  { label: "Deploy", value: "deploy" },
  { label: "Security", value: "audit" },
  { label: "Payments", value: "payment" },
  { label: "Wallet", value: "wallet" },
  { label: "Errors", value: "error" },
];

export default function ActivityPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const { events, loading } = useActivity();

  // Use real events if available, otherwise fall back to mock
  const eventsList = events.length > 0 ? events : MOCK_ACTIVITY;

  const filtered = useMemo(() => {
    let list = eventsList.map((e: any) => ({
      id: e.id,
      type: (e.type || "info") as ActivityType,
      title: e.title || e.msg || "",
      detail: e.detail || "",
      agent: e.agent_id ? "system" : "system",
      timestamp: e.timestamp || new Date().toISOString(),
    }));
    if (typeFilter) list = list.filter((e: any) => e.type === typeFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((e: any) =>
        e.title.toLowerCase().includes(q) ||
        (e.detail ?? "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [search, typeFilter, eventsList]);

  return (
    <div className="p-6">
      <PageHeader
        tag="Operations"
        title="Activity Feed"
        subtitle="Real-time event timeline across all agents and operations."
        actions={
          <SearchBar value={search} onChange={setSearch} placeholder="Search events…" className="w-52" />
        }
      />

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5 mb-5">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setTypeFilter(tab.value)}
            className="px-3 py-1.5 rounded-xl text-[11px] font-mono transition-all"
            style={{
              background: typeFilter === tab.value ? "rgba(0,229,255,0.08)" : "rgba(255,255,255,0.03)",
              color: typeFilter === tab.value ? "#00e5ff" : "#4a4f62",
              border: `1px solid ${typeFilter === tab.value ? "rgba(0,229,255,0.2)" : "rgba(255,255,255,0.05)"}`,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Panel padding={false}>
        <div className="p-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
            <span className="text-[10px] font-mono text-[#4a4f62]">
              {filtered.length} events · Live
            </span>
          </div>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 600 }}>
          {filtered.map((event, i) => {
            const cfg = TYPE_CFG[event.type];
            const agentColor = AGENT_COLORS[event.agent] ?? "#8b90a0";
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.025 }}
                className="flex gap-4 px-5 py-3.5 border-b hover:bg-white/[0.015] transition-colors"
                style={{ borderColor: "rgba(255,255,255,0.03)" }}
              >
                {/* Icon */}
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: cfg.bg, color: cfg.color }}
                >
                  {cfg.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[12px] text-[#f0f2f5] font-medium">{event.title}</span>
                    <span
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded-full capitalize flex-shrink-0"
                      style={{ background: `${agentColor}15`, color: agentColor }}
                    >
                      {event.agent}
                    </span>
                  </div>
                  {event.detail && (
                    <div className="text-[10px] font-mono text-[#4a4f62]">{event.detail}</div>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-[9px] font-mono text-[#4a4f62] flex-shrink-0 pt-1">
                  {new Date(event.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </div>
              </motion.div>
            );
          })}

          {filtered.length === 0 && (
            <div className="text-center py-14 font-mono text-[11px] text-[#4a4f62]">
              No events matching filter
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}
