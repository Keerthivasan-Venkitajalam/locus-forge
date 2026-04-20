import { motion } from "framer-motion";
import { useStore } from "@/store/sim";

const STATUS_STYLES = {
  idle:         { label: "Idle",         color: "#4a4f62", bg: "rgba(255,255,255,0.03)" },
  provisioning: { label: "Provisioning", color: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
  deploying:    { label: "Deploying",    color: "#4fc3f7", bg: "rgba(79,195,247,0.08)" },
  live:         { label: "Live",         color: "#34d399", bg: "rgba(52,211,153,0.08)" },
  failed:       { label: "Failed",       color: "#f87171", bg: "rgba(248,113,113,0.08)" },
} as const;

const ICONS = {
  backend:  (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/>
      <line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>
    </svg>
  ),
  database: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  ),
  domain:   (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
};

export function DeploymentsPanel() {
  const deployments = useStore((s) => s.deployments);

  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: "rgba(14,16,21,0.8)",
        border: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase mb-4">
        Deployments
      </div>

      <div className="space-y-4">
        {(Object.values(deployments) as import("@/store/sim").DeploymentItem[]).map((dep) => {
          const style = STATUS_STYLES[dep.status as keyof typeof STATUS_STYLES] ?? STATUS_STYLES.idle;
          const icon = ICONS[dep.key as keyof typeof ICONS];
          const isActive = dep.status === "provisioning" || dep.status === "deploying";

          return (
            <div key={dep.key}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span style={{ color: style.color }}>{icon}</span>
                  <span className="text-[12px] text-[#8b90a0]">{dep.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[9px] font-mono px-2 py-0.5 rounded-full"
                    style={{ background: style.bg, color: style.color }}
                  >
                    {style.label}
                  </span>
                  {dep.status === "live" && (
                    <span className="text-[10px] font-mono text-[#34d399]">
                      {dep.progress.toFixed(0)}%
                    </span>
                  )}
                </div>
              </div>

              <div
                className="h-1 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,0.04)" }}
              >
                <motion.div
                  className="h-full rounded-full relative overflow-hidden"
                  style={{
                    background: dep.status === "live"
                      ? "#34d399"
                      : dep.status === "failed"
                      ? "#f87171"
                      : `linear-gradient(90deg, ${style.color}80, ${style.color})`,
                  }}
                  animate={{ width: `${dep.progress}%` }}
                  transition={{ duration: 0.3, ease: "linear" }}
                >
                  {isActive && (
                    <motion.div
                      className="absolute inset-0"
                      style={{
                        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                      }}
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                </motion.div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
