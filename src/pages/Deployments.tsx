import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MetricCard } from "@/components/shared/MetricCard";
import { Btn } from "@/components/shared/Btn";
import { MOCK_DEPLOYMENTS, type MockDeployment } from "@/data/mockDeployments";

const ENV_COLOR: Record<string, string> = {
  production: "#34d399",
  staging: "#f59e0b",
  preview: "#4fc3f7",
};

function DeploymentRow({ dep }: { dep: MockDeployment }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <motion.div
        className="grid items-center px-4 py-3.5 hover:bg-white/[0.02] transition-colors cursor-pointer"
        style={{ gridTemplateColumns: "1fr 100px 100px 80px 80px 100px 44px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
        onClick={() => setExpanded((v) => !v)}
      >
        <div>
          <div className="font-mono text-[12px] text-[#f0f2f5]">{dep.name}</div>
          <div className="text-[10px] text-[#4a4f62] truncate max-w-xs mt-0.5">{dep.prompt}</div>
        </div>
        <StatusBadge status={dep.status} />
        <div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full"
            style={{ background: `${ENV_COLOR[dep.environment]}15`, color: ENV_COLOR[dep.environment] }}>
            {dep.environment}
          </span>
        </div>
        <div className="font-mono text-[11px] text-[#8b90a0]">{dep.region}</div>
        <div className="font-mono text-[11px]" style={{ color: dep.uptimePct >= 99 ? "#34d399" : dep.uptimePct > 0 ? "#f59e0b" : "#f87171" }}>
          {dep.uptime}
        </div>
        <div className="font-mono text-[11px] text-[#8b90a0]">
          {dep.monthlyCost > 0 ? `$${dep.monthlyCost.toFixed(2)}/mo` : "—"}
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          className="text-[#4a4f62] flex items-center justify-center"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
            style={{ background: "rgba(255,255,255,0.01)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
          >
            <div className="p-4 grid grid-cols-2 gap-4">
              {/* Services */}
              <div>
                <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-3">Services</div>
                <div className="space-y-2.5">
                  {dep.services.map((svc) => (
                    <div key={svc.key}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-[#8b90a0]">{svc.label}</span>
                        <StatusBadge status={svc.status} />
                      </div>
                      <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${svc.progress}%`,
                            background: svc.status === "live" ? "#34d399" : svc.status === "failed" ? "#f87171" : "#f59e0b",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Metrics */}
              <div>
                <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-3">Live Metrics</div>
                <div className="grid grid-cols-2 gap-2">
                  {dep.metrics.map((m) => (
                    <div key={m.label} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                      <div className="text-[9px] font-mono text-[#4a4f62] mb-1">{m.label}</div>
                      <div className="font-mono text-[12px] text-[#f0f2f5]">{m.value}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <div className="text-[10px] font-mono text-[#4a4f62]">
                    Commit <span className="text-[#4fc3f7]">{dep.commitHash}</span> · {dep.branch}
                  </div>
                </div>
                <div className="text-[10px] font-mono text-[#4a4f62] mt-1">
                  URL: <a href={`https://${dep.url}`} target="_blank" rel="noopener noreferrer" className="text-[#4fc3f7] hover:underline">{dep.url}</a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DeploymentsPage() {
  const liveCount = MOCK_DEPLOYMENTS.filter((d) => d.status === "live").length;
  const totalCost = MOCK_DEPLOYMENTS.reduce((sum, d) => sum + d.monthlyCost, 0);

  return (
    <div className="p-6">
      <PageHeader
        tag="Infrastructure"
        title="Deployments"
        subtitle="All active and historical deployments managed by the Architect Agent."
        actions={<Btn variant="primary" size="sm">New Deployment</Btn>}
      />

      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Total Deployments" value={MOCK_DEPLOYMENTS.length.toString()} color="#4fc3f7" />
        <MetricCard label="Live" value={liveCount.toString()} color="#34d399" />
        <MetricCard label="Failed" value="1" color="#f87171" />
        <MetricCard label="Monthly Cost" value={`$${totalCost.toFixed(2)}`} color="#8b90a0" />
      </div>

      <Panel padding={false}>
        {/* Table header */}
        <div
          className="grid px-4 py-2.5"
          style={{ gridTemplateColumns: "1fr 100px 100px 80px 80px 100px 44px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          {["Deployment", "Status", "Environment", "Region", "Uptime", "Cost", ""].map((h) => (
            <div key={h} className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest">{h}</div>
          ))}
        </div>

        {MOCK_DEPLOYMENTS.map((dep) => (
          <DeploymentRow key={dep.id} dep={dep} />
        ))}
      </Panel>
    </div>
  );
}
