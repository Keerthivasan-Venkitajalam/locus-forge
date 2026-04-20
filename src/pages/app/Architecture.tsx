import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const LAYERS = [
  {
    id: "user",
    label: "User Layer",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.2)",
    nodes: [
      { id: "cli", label: "CLI / SDK", desc: "Command-line interface and TypeScript SDK" },
      { id: "web", label: "Web Console", desc: "Browser-based control panel" },
      { id: "api", label: "REST API", desc: "Programmatic access endpoint" },
    ],
  },
  {
    id: "orchestrator",
    label: "Orchestration Layer",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.2)",
    nodes: [
      { id: "router", label: "Task Router", desc: "Distributes work to agents" },
      { id: "scheduler", label: "Scheduler", desc: "Manages agent concurrency" },
      { id: "monitor", label: "Monitor", desc: "Health checks and failover" },
    ],
  },
  {
    id: "agents",
    label: "Agent Layer",
    color: "#38bdf8",
    bg: "rgba(56,189,248,0.08)",
    border: "rgba(56,189,248,0.2)",
    nodes: [
      { id: "architect", label: "Architect Agent", desc: "Code generation & deployment" },
      { id: "assessor", label: "Assessor Agent", desc: "Security & audit scanning" },
      { id: "escrow", label: "Escrow Agent", desc: "Programmable payment release" },
    ],
  },
  {
    id: "infra",
    label: "Infrastructure Layer",
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.2)",
    nodes: [
      { id: "aws", label: "AWS / GCP", desc: "Cloud compute & storage" },
      { id: "db", label: "PostgreSQL", desc: "Persistent application data" },
      { id: "cdn", label: "CDN / Edge", desc: "Global content delivery" },
    ],
  },
  {
    id: "settlement",
    label: "Settlement Layer",
    color: "#34d399",
    bg: "rgba(52,211,153,0.08)",
    border: "rgba(52,211,153,0.2)",
    nodes: [
      { id: "l2", label: "Locus L2", desc: "EVM-compatible L2 rollup" },
      { id: "escrow-contract", label: "Escrow Contract", desc: "On-chain USDC escrow logic" },
      { id: "proof", label: "Proof Registry", desc: "Tamper-proof audit proofs" },
    ],
  },
];

const FLOW_STEPS = [
  { n: "01", title: "Prompt",    desc: "User submits a natural language build prompt via CLI, web, or API.",   color: "#3b82f6", icon: "💬" },
  { n: "02", title: "Route",     desc: "Task Router parses intent and schedules the Architect Agent.",          color: "#8b5cf6", icon: "↗" },
  { n: "03", title: "Build",     desc: "Architect generates code, provisions infra, and deploys in <15s.",     color: "#38bdf8", icon: "⚙" },
  { n: "04", title: "Audit",     desc: "Assessor scans for vulnerabilities and signs a cryptographic proof.",   color: "#fbbf24", icon: "🛡" },
  { n: "05", title: "Verify",    desc: "Escrow contract verifies the on-chain proof against release conditions.", color: "#f59e0b", icon: "✓" },
  { n: "06", title: "Settle",    desc: "USDC bounties are released atomically to all agents in one transaction.", color: "#34d399", icon: "$" },
];

export default function ArchitecturePage() {
  const [activeLayer, setActiveLayer] = useState<string | null>(null);
  const [activeNode, setActiveNode] = useState<string | null>(null);

  return (
    <div className="p-6 max-w-[1100px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-[22px] text-white mb-1">Architecture</h1>
          <p className="text-[13px] text-[var(--t2)]">System design, agent communication, and deployment infrastructure.</p>
        </div>
        <Link to="/console" className="btn btn-primary">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Deploy Now
        </Link>
      </div>

      {/* Layer diagram */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-0.5">System Architecture</div>
            <h2 className="font-display font-semibold text-[15px]">Five-Layer Stack</h2>
          </div>
          <span className="text-[11px] text-[var(--t2)]">Click any layer to explore</span>
        </div>

        <div className="space-y-2">
          {LAYERS.map((layer, li) => (
            <motion.div
              key={layer.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: li * 0.07 }}
              onClick={() => setActiveLayer(activeLayer === layer.id ? null : layer.id)}
              className="rounded-xl p-4 cursor-pointer transition-all"
              style={{
                background: activeLayer === layer.id ? layer.bg : "var(--bg2)",
                border: `1px solid ${activeLayer === layer.id ? layer.border : "var(--b1)"}`,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: layer.color, boxShadow: `0 0 8px ${layer.color}60` }} />
                  <span className="font-display font-semibold text-[13px]" style={{ color: activeLayer === layer.id ? layer.color : "var(--t0)" }}>
                    {layer.label}
                  </span>
                </div>
                <motion.div animate={{ rotate: activeLayer === layer.id ? 90 : 0 }} className="text-[var(--t3)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </motion.div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {layer.nodes.map((node) => (
                  <motion.div
                    key={node.id}
                    onClick={(e) => { e.stopPropagation(); setActiveNode(activeNode === node.id ? null : node.id); }}
                    className="rounded-lg p-3 transition-all cursor-pointer"
                    style={{
                      background: activeNode === node.id ? `${layer.color}15` : "var(--bg3)",
                      border: `1px solid ${activeNode === node.id ? `${layer.color}30` : "var(--b0)"}`,
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="font-semibold text-[12px] text-[var(--t0)] mb-0.5">{node.label}</div>
                    <div className="text-[10px] text-[var(--t3)] leading-snug">{node.desc}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Connector arrows between layers */}
        <div className="flex justify-center mt-3 gap-6">
          {LAYERS.map((l, i) => i < LAYERS.length - 1 && (
            <div key={l.id} className="flex items-center gap-1 text-[10px] font-mono text-[var(--t3)]">
              <div className="w-0.5 h-3 rounded-full" style={{ background: `linear-gradient(${l.color}, ${LAYERS[i+1].color})` }} />
            </div>
          ))}
        </div>
      </div>

      {/* Deployment flow */}
      <div className="card p-6 mb-6">
        <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-0.5">Execution Pipeline</div>
        <h2 className="font-display font-semibold text-[15px] mb-5">Six-Step Deployment Flow</h2>
        <div className="grid grid-cols-3 gap-4">
          {FLOW_STEPS.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-xl p-4 relative overflow-hidden"
              style={{ background: "var(--bg2)", border: "1px solid var(--b1)" }}
            >
              <div className="absolute top-3 right-3 text-[20px] opacity-10">{step.icon}</div>
              <div className="font-mono text-[11px] mb-2" style={{ color: step.color }}>{step.n}</div>
              <div className="font-display font-bold text-[15px] text-white mb-1.5">{step.title}</div>
              <div className="text-[11px] text-[var(--t2)] leading-relaxed">{step.desc}</div>
              {i < FLOW_STEPS.length - 1 && (
                <div className="absolute -right-1 top-1/2 -translate-y-1/2 text-[var(--t3)] hidden lg:block">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Integration specs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-3">API & Integrations</div>
          <div className="space-y-3">
            {[
              { label: "REST API",       desc: "HTTPS endpoints for all agent operations",           status: "live" },
              { label: "WebSocket",      desc: "Real-time event streaming for agent state changes",   status: "live" },
              { label: "Webhook",        desc: "Push notifications on deployment, audit, payment",    status: "live" },
              { label: "GitHub Actions", desc: "CI/CD integration via GitHub Actions workflow",       status: "beta" },
              { label: "Slack Bot",      desc: "Deploy and monitor from your Slack workspace",        status: "coming" },
              { label: "Vercel Plugin",  desc: "One-click deploy from Vercel dashboard",             status: "coming" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3 p-2.5 rounded-lg" style={{ background: "var(--bg2)" }}>
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${item.status === "live" ? "dot-live" : item.status === "beta" ? "dot-blue" : "dot-idle"}`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-[var(--t0)]">{item.label}</span>
                    {item.status !== "live" && (
                      <span className={`badge ${item.status === "beta" ? "badge-blue" : "badge-gray"} text-[9px]`}>{item.status}</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[var(--t2)] mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-3">Payment & Settlement</div>
          <div className="space-y-3">
            {[
              { label: "USDC on Locus L2",     desc: "Primary settlement currency on L2 rollup",  color: "#34d399" },
              { label: "Programmable Escrow",   desc: "Multi-condition release via smart contracts", color: "#34d399" },
              { label: "On-chain Audit Proofs", desc: "Tamper-proof ZK proofs for every audit",     color: "#fbbf24" },
              { label: "Atomic Settlement",     desc: "All bounties release in a single L2 tx",     color: "#3b82f6" },
              { label: "Gas Abstraction",       desc: "No ETH required — gas is paid in USDC",      color: "#8b5cf6" },
              { label: "Multi-sig Disputes",    desc: "2-of-3 dispute resolution for edge cases",   color: "#f59e0b" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3 p-2.5 rounded-lg" style={{ background: "var(--bg2)" }}>
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: item.color }} />
                <div>
                  <div className="text-[12px] font-medium text-[var(--t0)]">{item.label}</div>
                  <div className="text-[10px] text-[var(--t2)] mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
