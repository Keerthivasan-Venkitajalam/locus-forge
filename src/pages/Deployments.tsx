import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MetricCard } from "@/components/shared/MetricCard";
import { useSettingsStore } from "@/store/settingsStore";
import {
  getSavedDeployments,
  refreshBuildDeployment,
  type LiveBuildDeployment,
} from "@/lib/locusRuntimeApi";

const BUILD_STATUS: Record<string, "live" | "pending" | "failed"> = {
  healthy: "live",
  deploying: "pending",
  building: "pending",
  queued: "pending",
  failed: "failed",
  cancelled: "failed",
  rolled_back: "failed",
};

function normalizeStatus(status: string): "live" | "pending" | "failed" {
  return BUILD_STATUS[status.toLowerCase()] || "pending";
}

function DeploymentRow({
  dep,
  refreshing,
  onRefresh,
}: {
  dep: LiveBuildDeployment;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const normalized = normalizeStatus(dep.status);

  return (
    <div
      className="grid items-center px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
      style={{ gridTemplateColumns: "1fr 110px 130px 1fr 100px 120px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
    >
      <div>
        <div className="font-mono text-[12px] text-[#f0f2f5]">{dep.deploymentId}</div>
        <div className="text-[10px] text-[#4a4f62] truncate max-w-xs mt-0.5">{dep.prompt}</div>
      </div>

      <StatusBadge status={normalized} />

      <div className="font-mono text-[11px] text-[#8b90a0]">{dep.serviceId || "—"}</div>

      <div className="font-mono text-[11px] text-[#8b90a0] truncate pr-3">
        {dep.serviceUrl ? (
          <a href={dep.serviceUrl} target="_blank" rel="noopener noreferrer" className="text-[#4fc3f7] hover:underline">
            {dep.serviceUrl}
          </a>
        ) : (
          "Awaiting healthy URL"
        )}
      </div>

      <div className="font-mono text-[11px] text-[#8b90a0]">
        {new Date(dep.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </div>

      <button
        onClick={onRefresh}
        disabled={refreshing}
        className="text-[10px] font-mono px-2 py-1 rounded justify-self-start"
        style={{ background: "rgba(255,255,255,0.06)", color: "#e2e8f0", opacity: refreshing ? 0.5 : 1 }}
      >
        {refreshing ? "..." : "Refresh"}
      </button>
    </div>
  );
}

export default function DeploymentsPage() {
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);
  const [deployments, setDeployments] = useState<LiveBuildDeployment[]>(() => getSavedDeployments());
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const liveCount = useMemo(
    () => deployments.filter((item) => normalizeStatus(item.status) === "live").length,
    [deployments]
  );
  const failedCount = useMemo(
    () => deployments.filter((item) => normalizeStatus(item.status) === "failed").length,
    [deployments]
  );

  useEffect(() => {
    setDeployments(getSavedDeployments());
  }, []);

  const refreshOne = async (deploymentId: string) => {
    setRefreshingId(deploymentId);
    try {
      await refreshBuildDeployment(deploymentId, apiBaseUrl || undefined);
      setDeployments(getSavedDeployments());
    } finally {
      setRefreshingId(null);
    }
  };

  const refreshAll = async () => {
    for (const dep of deployments) {
      await refreshOne(dep.deploymentId);
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        tag="Infrastructure"
        title="Deployments"
        subtitle="Live Build with Locus deployment history and current status."
        actions={
          <button
            onClick={refreshAll}
            className="text-[11px] font-mono px-3 py-1.5 rounded-lg"
            style={{ background: "rgba(255,255,255,0.06)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            Refresh All
          </button>
        }
      />

      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Total Deployments" value={deployments.length.toString()} color="#4fc3f7" />
        <MetricCard label="Live" value={liveCount.toString()} color="#34d399" />
        <MetricCard label="Failed" value={failedCount.toString()} color="#f87171" />
        <MetricCard label="Queued/Deploying" value={(deployments.length - liveCount - failedCount).toString()} color="#f59e0b" />
      </div>

      <Panel padding={false}>
        {/* Table header */}
        <div
          className="grid px-4 py-2.5"
          style={{ gridTemplateColumns: "1fr 110px 130px 1fr 100px 120px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          {["Deployment", "Status", "Service", "URL", "Created", "Actions"].map((h) => (
            <div key={h} className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest">{h}</div>
          ))}
        </div>

        {deployments.length === 0 ? (
          <div className="px-4 py-8 text-[12px] text-[#8b90a0]">
            No live deployments yet. Launch a mission in Live mode to create a Build with Locus deployment.
          </div>
        ) : (
          deployments.map((dep) => (
            <DeploymentRow
              key={dep.deploymentId}
              dep={dep}
              refreshing={refreshingId === dep.deploymentId}
              onRefresh={() => refreshOne(dep.deploymentId)}
            />
          ))
        )}
      </Panel>
    </div>
  );
}
