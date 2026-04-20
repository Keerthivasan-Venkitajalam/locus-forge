import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MOCK_PROJECTS } from "@/data/mockData";

const STATUS_STYLE: Record<string, { badge: string; dot: string }> = {
  live:    { badge: "badge-green", dot: "dot-live" },
  failed:  { badge: "badge-red",   dot: "dot-error" },
  pending: { badge: "badge-amber", dot: "dot-warn" },
};

const LANG_COLOR: Record<string, string> = {
  "Next.js": "#3b82f6", "FastAPI": "#f59e0b", "React": "#38bdf8",
  "Node.js": "#10b981", "Python": "#8b5cf6", "Django": "#ef4444",
};

export default function ProjectsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");

  const filtered = MOCK_PROJECTS.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.lang.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1200px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-[22px] text-white mb-1">Projects</h1>
          <p className="text-[13px] text-[var(--t2)]">{MOCK_PROJECTS.length} projects · {MOCK_PROJECTS.filter(p => p.status === "live").length} live</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: "var(--bg2)", border: "1px solid var(--b1)" }}>
            {(["grid", "list"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)}
                className="px-2.5 py-1.5 rounded-md text-[11px] transition-all"
                style={{ background: view === v ? "var(--bg4)" : "transparent", color: view === v ? "var(--t0)" : "var(--t2)" }}>
                {v === "grid"
                  ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                  : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                }
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 rounded-lg h-9"
            style={{ background: "var(--bg2)", border: "1px solid var(--b1)" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--t2)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects…"
              className="text-[12px] bg-transparent outline-none placeholder:text-[var(--t3)] w-36" />
          </div>
          <Link to="/console" className="btn btn-primary">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Project
          </Link>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((p, i) => {
            const s = STATUS_STYLE[p.status];
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card card-hover p-5 cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    <span className={`badge ${s.badge}`}>{p.status}</span>
                  </div>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md"
                    style={{ background: `${LANG_COLOR[p.lang] ?? "#3b82f6"}15`, color: LANG_COLOR[p.lang] ?? "#3b82f6" }}>
                    {p.lang}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-[14px] text-white mb-1">{p.name}</h3>
                <p className="text-[11px] text-[var(--t2)] mb-4">{p.builds} builds · last {p.lastBuild}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[var(--t2)]">Monthly cost</span>
                  <span className="font-mono text-[12px]" style={{ color: p.cost > 0 ? "var(--t0)" : "var(--t3)" }}>
                    {p.cost > 0 ? `$${p.cost.toFixed(2)}` : "—"}
                  </span>
                </div>
              </motion.div>
            );
          })}
          {/* New project card */}
          <Link to="/console"
            className="card border-dashed flex flex-col items-center justify-center gap-2 p-5 cursor-pointer transition-colors hover:bg-white/[0.02]"
            style={{ borderColor: "var(--b2)", minHeight: 140 }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--bg3)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--t2)" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </div>
            <span className="text-[12px] text-[var(--t2)]">New project</span>
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="grid px-4 py-2.5 text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider"
            style={{ gridTemplateColumns: "1fr 80px 80px 80px 80px 80px", borderBottom: "1px solid var(--b1)" }}>
            {["Project", "Status", "Language", "Builds", "Last Build", "Cost"].map(h => <div key={h}>{h}</div>)}
          </div>
          {filtered.map((p, i) => {
            const s = STATUS_STYLE[p.status];
            return (
              <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="grid items-center px-4 py-3 hover:bg-white/[0.02] transition-colors cursor-pointer"
                style={{ gridTemplateColumns: "1fr 80px 80px 80px 80px 80px", borderBottom: "1px solid var(--b0)" }}>
                <span className="font-medium text-[13px] text-[var(--t0)]">{p.name}</span>
                <span className={`badge ${s.badge} w-fit`}>{p.status}</span>
                <span className="font-mono text-[11px]" style={{ color: LANG_COLOR[p.lang] ?? "#3b82f6" }}>{p.lang}</span>
                <span className="text-[12px] text-[var(--t1)]">{p.builds}</span>
                <span className="text-[11px] text-[var(--t2)]">{p.lastBuild}</span>
                <span className="font-mono text-[12px] text-[var(--t0)]">{p.cost > 0 ? `$${p.cost.toFixed(2)}` : "—"}</span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
