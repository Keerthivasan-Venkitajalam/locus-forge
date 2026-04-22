import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/sim";
import { Link, useNavigate } from "react-router-dom";
import { useSettingsStore } from "@/store/settingsStore";
import { startLiveRun } from "@/lib/locusRuntimeApi";
import { useMissions } from "@/hooks/useMissions";
import { useAuth } from "@/context/AuthContext";
import { useRealAgents } from "@/hooks/useRealAgents";
import { useRealAgentStore } from "@/store/realAgentStore";

const SUGGESTIONS = [
  "Deploy a Next.js SaaS starter with Stripe billing and auth",
  "Build a REST API with PostgreSQL and Redis caching",
  "Create a React dashboard with real-time WebSocket data",
  "Set up a Python FastAPI microservice with Docker",
  "Build a Node.js worker service with queue processing",
];

const TONE_COLORS: Record<string, string> = {
  primary: "#38bdf8",
  warning: "#fbbf24",
  success: "#10b981",
  muted:   "var(--t2)",
  danger:  "#ef4444",
};

const AGENT_COLORS: Record<string, string> = {
  architect: "#38bdf8",
  assessor:  "#fbbf24",
  escrow:    "#34d399",
  system:    "var(--t2)",
};

const AGENT_NAMES   = { architect: "Architect", assessor: "Assessor",  escrow: "Escrow"   };
const AGENT_ROLES   = { architect: "Build & Deploy", assessor: "Security", escrow: "Payments" };
const AGENT_COLORS2 = { architect: "#38bdf8", assessor: "#fbbf24", escrow: "#34d399" };

function AgentPanel() {
  const agents      = useStore((s) => s.agents);
  const wallets     = useStore((s) => s.wallets);
  const deployments = useStore((s) => s.deployments);
  const transactions = useStore((s) => s.transactions);
  const depList = Object.values(deployments);

  return (
    <div className="w-72 flex-shrink-0 flex flex-col overflow-hidden" style={{ borderLeft: "1px solid var(--b0)" }}>
      {/* Agents */}
      <div className="p-4" style={{ borderBottom: "1px solid var(--b0)" }}>
        <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-3">Agents</div>
        <div className="space-y-2">
          {(["architect", "assessor", "escrow"] as const).map((key) => {
            const state    = agents[key];
            const isActive = state === "active";
            const color    = AGENT_COLORS2[key];
            return (
              <div key={key}
                className="flex items-center justify-between p-2.5 rounded-lg transition-all"
                style={{
                  background: isActive ? `${color}0d` : "var(--bg2)",
                  border: `1px solid ${isActive ? `${color}25` : "var(--b0)"}`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full"
                    style={{ background: isActive ? color : "var(--t3)", boxShadow: isActive ? `0 0 6px ${color}` : "none" }} />
                  <div>
                    <div className="text-[11px] font-medium text-[var(--t0)]">{AGENT_NAMES[key]}</div>
                    <div className="text-[10px] text-[var(--t3)]">{AGENT_ROLES[key]}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[10px]" style={{ color: isActive ? color : "var(--t3)" }}>
                    {isActive ? "●" : "○"}
                  </div>
                  <div className="font-mono text-[9px] text-[var(--t3)] mt-0.5">
                    ${(wallets[key] ?? 0).toFixed(0)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deployments */}
      <div className="p-4" style={{ borderBottom: "1px solid var(--b0)" }}>
        <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-3">Deployments</div>
        <div className="space-y-2.5">
          {depList.map((dep) => (
            <div key={dep.key}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-[var(--t1)]">{dep.label}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full"
                  style={{
                    background: dep.status === "live" ? "rgba(16,185,129,0.1)" : dep.status === "idle" ? "var(--bg3)" : "rgba(59,130,246,0.1)",
                    color: dep.status === "live" ? "#10b981" : dep.status === "idle" ? "var(--t3)" : "#60a5fa",
                  }}>
                  {dep.status}
                </span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--bg3)" }}>
                <motion.div
                  className="h-full rounded-full"
                  animate={{ width: `${dep.progress}%` }}
                  transition={{ duration: 0.3 }}
                  style={{
                    background: dep.status === "live" ? "#10b981" : dep.status === "failed" ? "#ef4444" : "linear-gradient(90deg,#3b82f6,#6366f1)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider">Transactions</div>
          <Link to="/transactions" className="text-[10px] text-[var(--t3)] hover:text-[var(--t1)]">all →</Link>
        </div>
        <div className="space-y-1.5">
          {transactions.length === 0 ? (
            <div className="text-[11px] text-[var(--t3)] font-mono">No transactions yet</div>
          ) : (
            transactions.slice(0, 6).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[var(--t3)] truncate flex-1">{tx.hash}</span>
                <span className="font-mono text-[11px] text-[var(--t0)] ml-2">${tx.amount.toFixed(2)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function ConsolePage() {
  const navigate = useNavigate();
  const running      = useStore((s) => s.running);
  const completed    = useStore((s) => s.completed);
  const logs         = useStore((s) => s.logs);
  const totalSpent   = useStore((s) => s.totalSpent);
  const start        = useStore((s) => s.start);
  const reset        = useStore((s) => s.reset);
  const dismissComplete = useStore((s) => s.dismissComplete);
  const simulationMode = useSettingsStore((s) => s.simulationMode);
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);
  const { isAuthenticated } = useAuth();
  const { startMission } = useMissions();
  const { startRealAgents, stopRealAgents, isRunning: realAgentsRunning } = useRealAgents();
  const realAgentState = useRealAgentStore();

  const [input, setInput] = useState("");
  const [showSugg, setShowSugg] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [useRealMode, setUseRealMode] = useState(false);
  const logRef   = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs.length]);

  const canDeploy = input.trim().length > 4 && !running && !realAgentsRunning && isAuthenticated;
  const isActuallyRunning = running || realAgentsRunning;

  const handleDeploy = async () => {
    if (!canDeploy) return;
    const prompt = input.trim();
    setDeployError(null);

    try {
      if (useRealMode) {
        // Use real AI agents
        await startRealAgents(prompt);
        // Navigate to sandbox-engine view after starting agents
        // Wait a bit for sandbox to be created
        setTimeout(() => {
          const sandboxId = useRealAgentStore.getState().sandboxId;
          if (sandboxId) {
            navigate(`/sandbox-engine?sandboxId=${sandboxId}`);
          }
        }, 1000);
      } else if (simulationMode) {
        // Start real mission via API
        const mission = await startMission(prompt);
        start(prompt, {
          summary: mission.summary || `Building: ${prompt.slice(0, 50)}...`,
          buildSteps: mission.build_steps || [],
          assessorFindings: mission.assessor_findings || [],
          escrowActions: mission.escrow_actions || [],
          budgetUsd: mission.budget_usdc,
          model: mission.model,
        });
      } else {
        const live = await startLiveRun(prompt, apiBaseUrl);
        const mission = {
          ...live.mission,
          summary: `${live.mission.summary} Live run started with Pay with Locus + Build with Locus.`,
          buildSteps: [
            `Build with Locus deployment queued: ${live.deployment.deploymentId}`,
            live.deployment.serviceUrl
              ? `Service endpoint: ${live.deployment.serviceUrl}`
              : "Service URL will appear when deployment reaches healthy.",
            ...(live.mission.buildSteps || []),
          ],
          escrowActions: [
            `Pay with Locus checkout created: ${live.checkout.id}`,
            `Checkout URL: ${live.checkout.checkoutUrl}`,
            ...(live.mission.escrowActions || []),
          ],
        };

        start(prompt, mission);

        if (live.checkout.checkoutUrl) {
          window.open(live.checkout.checkoutUrl, "_blank", "noopener,noreferrer");
        }
      }

      setInput("");
      setShowSugg(false);
    } catch (error) {
      setDeployError((error as Error).message || "Failed to start mission");
    }
  };

  const handleReset = () => {
    if (realAgentsRunning) {
      stopRealAgents();
    }
    reset();
    realAgentState.reset();
  };

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 56px)", overflow: "hidden" }}>
      {/* Console chrome header */}
      <div className="flex items-center justify-between px-6 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--b0)", background: "var(--bg1)" }}>
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: "#ef4444" }} />
            <div className="w-3 h-3 rounded-full" style={{ background: "#f59e0b" }} />
            <div className="w-3 h-3 rounded-full" style={{ background: "#10b981" }} />
          </div>
          <span className="font-mono text-[12px] text-[var(--t2)]">locus-forge — agent console</span>
          {isActuallyRunning && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-center gap-1.5 badge badge-blue">
              <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
              {useRealMode ? 'Real Agents Running' : 'Running'}
            </motion.div>
          )}
          {realAgentState.sandboxId && (
            <span className="text-[10px] text-[var(--t3)] font-mono">
              Sandbox: {realAgentState.sandboxId.slice(0, 8)}...
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-[11px] text-[var(--t2)] cursor-pointer">
            <input
              type="checkbox"
              checked={useRealMode}
              onChange={(e) => setUseRealMode(e.target.checked)}
              className="w-3 h-3"
            />
            Real AI Mode
          </label>
          {(isActuallyRunning || completed || logs.length > 0) && (
            <button onClick={handleReset} className="btn btn-ghost btn-sm">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.65"/>
              </svg>
              Reset
            </button>
          )}
          <span className="font-mono text-[11px] text-[var(--t3)]">
            Spent: <span className="text-[var(--t1)]">${totalSpent.toFixed(2)}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Main log area */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Prompt bar */}
          <div className="px-4 py-3 flex-shrink-0 relative" style={{ borderBottom: "1px solid var(--b0)" }}>
            {deployError && (
              <div className="mb-2 rounded-lg px-3 py-2 text-[11px] font-mono"
                style={{ background: "rgba(239,68,68,0.12)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.35)" }}>
                {deployError}
              </div>
            )}
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl"
              style={{ background: "var(--bg2)", border: `1px solid ${canDeploy ? "rgba(59,130,246,0.3)" : "var(--b2)"}` }}>
              <span className="font-mono text-[13px] text-[var(--t2)] flex-shrink-0">❯</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => { setInput(e.target.value); setShowSugg(e.target.value.length === 0); }}
                onFocus={() => input.length === 0 && setShowSugg(true)}
                onBlur={() => setTimeout(() => setShowSugg(false), 120)}
                onKeyDown={(e) => e.key === "Enter" && handleDeploy()}
                placeholder="Describe what you want to build and deploy…"
                disabled={isActuallyRunning}
                className="flex-1 font-mono text-[13px] bg-transparent outline-none placeholder:text-[var(--t3)] disabled:opacity-40"
              />
              {input.trim().length > 0 && !isActuallyRunning && (
                <button onClick={() => setInput("")} className="text-[var(--t3)] hover:text-[var(--t1)]">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
              <button onClick={handleDeploy} disabled={!canDeploy} className="btn btn-primary btn-sm flex-shrink-0"
                style={{ opacity: canDeploy ? 1 : 0.4 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                Deploy
              </button>
            </div>

            <AnimatePresence>
              {showSugg && !isActuallyRunning && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 4 }} exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-4 right-4 rounded-xl overflow-hidden z-20"
                  style={{ background: "var(--bg3)", border: "1px solid var(--b2)", boxShadow: "0 16px 50px rgba(0,0,0,0.5)" }}
                >
                  <div className="px-4 py-2" style={{ borderBottom: "1px solid var(--b1)" }}>
                    <span className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider">Suggested prompts</span>
                  </div>
                  {SUGGESTIONS.map((s, i) => (
                    <button key={i} className="w-full text-left px-4 py-2.5 font-mono text-[12px] text-[var(--t1)] hover:bg-white/[0.03] hover:text-[var(--t0)] transition-colors flex items-center gap-3"
                      onMouseDown={() => { setInput(s); setShowSugg(false); }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                      {s}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Log output */}
          <div ref={logRef} className="flex-1 overflow-y-auto p-4 terminal" style={{ background: "#050607" }}>
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: "var(--bg2)", border: "1px solid var(--b1)" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--t2)" strokeWidth="1.8">
                    <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>
                  </svg>
                </div>
                <p className="text-[13px] text-[var(--t2)] mb-1">Console ready</p>
                <p className="text-[11px] text-[var(--t3)]">Enter a prompt above and press Deploy to start the autonomous agent pipeline</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {logs.map((log) => (
                  <motion.div key={log.id} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-start gap-3 py-0.5">
                    <span className="text-[var(--t3)] font-mono text-[11px] w-[72px] flex-shrink-0 pt-px">{log.time}</span>
                    <span className="font-mono text-[11px] w-[80px] flex-shrink-0 pt-px capitalize"
                      style={{ color: AGENT_COLORS[log.agent] ?? "var(--t2)" }}>
                      [{log.agent}]
                    </span>
                    <span className="font-mono text-[12px] leading-snug"
                      style={{ color: TONE_COLORS[log.tone] ?? "var(--t2)" }}>
                      {log.message}
                    </span>
                  </motion.div>
                ))}
                {isActuallyRunning && (
                  <motion.div animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
                    className="font-mono text-[12px] text-[var(--t2)]">▋</motion.div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right agent panel */}
        <AgentPanel />
      </div>

      {/* Mission complete overlay */}
      <AnimatePresence>
        {completed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-50"
            style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
            onClick={dismissComplete}>
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl p-7 text-center relative overflow-hidden"
              style={{ background: "var(--bg2)", border: "1px solid rgba(16,185,129,0.25)", boxShadow: "0 40px 100px rgba(0,0,0,0.8)" }}>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 blur-[60px] opacity-20 pointer-events-none"
                style={{ background: "radial-gradient(circle,#10b981,transparent)" }} />
              <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)" }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h3 className="font-display font-bold text-[20px] text-white mb-1.5">Mission Complete</h3>
              <p className="text-[13px] text-[var(--t2)] mb-5">All agents settled. Deployment live, audited, and paid.</p>
              <div className="grid grid-cols-3 gap-2 mb-5">
                {[
                  { label: "Spent",  val: `$${totalSpent.toFixed(2)}` },
                  { label: "Agents", val: "3" },
                  { label: "Block",  val: "#18.4M" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl p-3" style={{ background: "var(--bg3)", border: "1px solid var(--b1)" }}>
                    <div className="font-mono text-[14px] font-semibold text-[#10b981]">{s.val}</div>
                    <div className="text-[9px] font-mono text-[var(--t3)] uppercase mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <button onClick={dismissComplete} className="btn w-full justify-center btn-lg"
                style={{ background: "linear-gradient(135deg,#10b981,#059669)", color: "white", border: "none", borderRadius: 12 }}>
                Continue
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
