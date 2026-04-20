import { motion } from "framer-motion";
import { useStore, AgentKey } from "@/store/sim";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";

interface AgentDef {
  key: AgentKey;
  label: string;
  role: string;
  color: string;
  dimColor: string;
  tasks: { idle: string; active: string; warning: string };
  statusLabels: { idle: string; active: string; warning: string; error: string };
  icon: React.ReactNode;
  accentShape: React.ReactNode;
}

const AGENTS: AgentDef[] = [
  {
    key: "architect",
    label: "Architect",
    role: "Build & Deploy",
    color: "#4fc3f7",
    dimColor: "rgba(79,195,247,0.06)",
    tasks: {
      idle: "Awaiting task assignment",
      active: "Building production codebase",
      warning: "Dependency conflict detected",
    },
    statusLabels: { idle: "Standby", active: "Deploying", warning: "Warning", error: "Error" },
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="2" width="9" height="9" rx="2" />
        <rect x="13" y="2" width="9" height="9" rx="2" />
        <rect x="2" y="13" width="9" height="9" rx="2" />
        <rect x="13" y="13" width="9" height="9" rx="2" />
      </svg>
    ),
    accentShape: (
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="absolute top-2 right-2 opacity-[0.07]">
        <rect x="4" y="4" width="33" height="33" rx="6" stroke="#4fc3f7" strokeWidth="1.5" />
        <rect x="43" y="4" width="33" height="33" rx="6" stroke="#4fc3f7" strokeWidth="1.5" />
        <rect x="4" y="43" width="33" height="33" rx="6" stroke="#4fc3f7" strokeWidth="1.5" />
        <rect x="43" y="43" width="33" height="33" rx="6" stroke="#4fc3f7" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    key: "assessor",
    label: "Assessor",
    role: "Security & Audit",
    color: "#f59e0b",
    dimColor: "rgba(245,158,11,0.06)",
    tasks: {
      idle: "Scanner on standby",
      active: "Running security analysis",
      warning: "Vulnerability flagged",
    },
    statusLabels: { idle: "Standby", active: "Scanning", warning: "Flagged", error: "Failed" },
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    accentShape: (
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="absolute top-2 right-2 opacity-[0.07]">
        <path d="M40 8 L72 20 L72 44 C72 60 58 72 40 76 C22 72 8 60 8 44 L8 20 Z" stroke="#f59e0b" strokeWidth="1.5" />
        <path d="M40 20 L62 28 L62 44 C62 56 53 64 40 68 C27 64 18 56 18 44 L18 28 Z" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 3" />
      </svg>
    ),
  },
  {
    key: "escrow",
    label: "Escrow",
    role: "Programmable Pay",
    color: "#34d399",
    dimColor: "rgba(52,211,153,0.06)",
    tasks: {
      idle: "Holding funds in reserve",
      active: "Releasing settlement",
      warning: "Condition unmet",
    },
    statusLabels: { idle: "Locked", active: "Releasing", warning: "Hold", error: "Frozen" },
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
    accentShape: (
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="absolute top-2 right-2 opacity-[0.07]">
        <rect x="8" y="36" width="64" height="40" rx="8" stroke="#34d399" strokeWidth="1.5" />
        <path d="M24 36 L24 26 C24 14 56 14 56 26 L56 36" stroke="#34d399" strokeWidth="1.5" />
        <circle cx="40" cy="54" r="6" stroke="#34d399" strokeWidth="1.5" />
      </svg>
    ),
  },
];

function StatusPip({ state, color }: { state: string; color: string }) {
  const isActive = state === "active";
  const isError = state === "error";
  const isWarning = state === "warning";

  return (
    <div className="relative flex items-center justify-center w-4 h-4">
      {isActive && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: color }}
          animate={{ scale: [1, 1.8], opacity: [0.4, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <div
        className="w-2 h-2 rounded-full transition-all duration-300"
        style={{
          background: isError ? "#f87171" : isWarning ? "#fbbf24" : isActive ? color : "#2a2e3f",
          boxShadow: isActive ? `0 0 8px ${color}` : "none",
        }}
      />
    </div>
  );
}

function AgentCard({ def }: { def: AgentDef }) {
  const state = useStore((s) => s.agents[def.key]);
  const balance = useStore((s) => s.wallets[def.key]);
  const animBalance = useCountUp(balance, 700);

  const active = state === "active";
  const error = state === "error";
  const warning = state === "warning";
  const task = def.tasks[state === "active" ? "active" : state === "warning" ? "warning" : "idle"];
  const statusLabel = def.statusLabels[state as keyof typeof def.statusLabels] ?? def.statusLabels.idle;

  return (
    <motion.div
      animate={error ? { x: [0, -3, 3, -2, 2, 0] } : { x: 0 }}
      transition={error ? { duration: 0.4, repeat: Infinity } : { duration: 0.2 }}
      className="relative overflow-hidden rounded-2xl transition-all duration-500"
      style={{
        background: active
          ? `linear-gradient(145deg, ${def.dimColor} 0%, rgba(14,16,21,0.95) 60%)`
          : "rgba(14,16,21,0.8)",
        border: `1px solid ${active ? def.color + "25" : error ? "#f8717130" : "rgba(255,255,255,0.06)"}`,
        boxShadow: active
          ? `0 0 40px ${def.color}18, inset 0 0 20px ${def.color}05`
          : error
          ? "0 0 30px rgba(248,113,113,0.2)"
          : "none",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Decorative accent shape */}
      {def.accentShape}

      {/* Scan line when active */}
      {active && (
        <motion.div
          className="absolute left-0 right-0 h-[1px] pointer-events-none"
          style={{ background: `linear-gradient(90deg, transparent, ${def.color}60, transparent)` }}
          initial={{ top: "0%" }}
          animate={{ top: ["0%", "100%", "0%"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="relative z-10 p-5">
        {/* Top row */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            {/* Icon orb */}
            <motion.div
              animate={active ? { boxShadow: [`0 0 0px ${def.color}00`, `0 0 20px ${def.color}60`, `0 0 0px ${def.color}00`] } : {}}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500"
              style={{
                background: active ? `${def.color}15` : "rgba(255,255,255,0.04)",
                border: `1px solid ${active ? def.color + "30" : "rgba(255,255,255,0.06)"}`,
                color: active ? def.color : "#4a4f62",
              }}
            >
              {def.icon}
            </motion.div>
            <div>
              <div className="font-display font-semibold text-[14px] text-[#f0f2f5]">
                {def.label}
              </div>
              <div className="text-[10px] font-mono text-[#4a4f62] tracking-wider uppercase mt-0.5">
                {def.role}
              </div>
            </div>
          </div>

          {/* Status badge */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{
              background: active
                ? `${def.color}12`
                : error
                ? "rgba(248,113,113,0.1)"
                : "rgba(255,255,255,0.04)",
              border: `1px solid ${active ? def.color + "30" : error ? "#f8717130" : "rgba(255,255,255,0.06)"}`,
            }}
          >
            <StatusPip state={state} color={def.color} />
            <span
              className="text-[10px] font-mono font-medium"
              style={{
                color: active ? def.color : error ? "#f87171" : "#4a4f62",
              }}
            >
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Wallet */}
        <div
          className="rounded-xl p-3.5 mb-3 transition-all duration-300"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase mb-1">
            Wallet Balance
          </div>
          <div
            className="font-mono text-[15px] font-medium tabular-nums transition-colors duration-300"
            style={{ color: active ? def.color : "#8b90a0" }}
          >
            {animBalance.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{" "}
            <span className="text-[11px] text-[#4a4f62]">USDC</span>
          </div>
        </div>

        {/* Current task */}
        <div
          className="rounded-xl p-3.5 transition-all duration-300"
          style={{
            background: active ? `${def.color}06` : "rgba(255,255,255,0.02)",
            border: `1px solid ${active ? def.color + "15" : "rgba(255,255,255,0.04)"}`,
          }}
        >
          <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase mb-1">
            Current Task
          </div>
          <div className="text-[12px] text-[#8b90a0] leading-snug">{task}</div>
          {active && (
            <motion.div
              className="mt-2 h-[2px] rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, transparent, ${def.color}, transparent)` }}
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function AgentCards() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {AGENTS.map((def) => (
        <AgentCard key={def.key} def={def} />
      ))}
    </div>
  );
}
