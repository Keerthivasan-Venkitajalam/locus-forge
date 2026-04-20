import { cn } from "@/lib/utils";

type Status = "idle" | "active" | "live" | "warning" | "error" | "failed" | "offline" | "pending" | "confirmed" | "stopped" | "deploying" | "provisioning";

const STATUS_MAP: Record<Status, { label: string; color: string; bg: string; dot: string }> = {
  idle:         { label: "Idle",         color: "#4a4f62", bg: "rgba(255,255,255,0.03)", dot: "#2a2e3f" },
  active:       { label: "Active",       color: "#4fc3f7", bg: "rgba(79,195,247,0.08)",  dot: "#4fc3f7" },
  live:         { label: "Live",         color: "#34d399", bg: "rgba(52,211,153,0.08)",  dot: "#34d399" },
  warning:      { label: "Warning",      color: "#f59e0b", bg: "rgba(245,158,11,0.08)",  dot: "#f59e0b" },
  error:        { label: "Error",        color: "#f87171", bg: "rgba(248,113,113,0.08)", dot: "#f87171" },
  failed:       { label: "Failed",       color: "#f87171", bg: "rgba(248,113,113,0.08)", dot: "#f87171" },
  offline:      { label: "Offline",      color: "#4a4f62", bg: "rgba(255,255,255,0.03)", dot: "#2a2e3f" },
  pending:      { label: "Pending",      color: "#f59e0b", bg: "rgba(245,158,11,0.08)",  dot: "#f59e0b" },
  confirmed:    { label: "Confirmed",    color: "#34d399", bg: "rgba(52,211,153,0.08)",  dot: "#34d399" },
  stopped:      { label: "Stopped",      color: "#4a4f62", bg: "rgba(255,255,255,0.03)", dot: "#2a2e3f" },
  deploying:    { label: "Deploying",    color: "#4fc3f7", bg: "rgba(79,195,247,0.08)",  dot: "#4fc3f7" },
  provisioning: { label: "Provisioning", color: "#f59e0b", bg: "rgba(245,158,11,0.08)",  dot: "#f59e0b" },
};

interface StatusBadgeProps {
  status: Status | string;
  size?: "sm" | "md";
  pulse?: boolean;
}

export function StatusBadge({ status, size = "sm", pulse }: StatusBadgeProps) {
  const cfg = STATUS_MAP[status as Status] ?? STATUS_MAP.idle;
  const isActive = ["active", "live", "deploying", "provisioning"].includes(status);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border",
        size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1"
      )}
      style={{
        background: cfg.bg,
        borderColor: `${cfg.color}30`,
      }}
    >
      <div className="relative flex items-center justify-center">
        {(pulse || isActive) && (
          <div
            className="absolute w-2.5 h-2.5 rounded-full animate-ping"
            style={{ background: cfg.dot, opacity: 0.35 }}
          />
        )}
        <div
          className={cn("rounded-full flex-shrink-0", size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2")}
          style={{ background: cfg.dot }}
        />
      </div>
      <span
        className={cn("font-mono font-medium", size === "sm" ? "text-[9px]" : "text-[10px]")}
        style={{ color: cfg.color }}
      >
        {cfg.label}
      </span>
    </div>
  );
}
