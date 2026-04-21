import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/sim";
import { useSettingsStore } from "@/store/settingsStore";
import { startLiveRun } from "@/lib/locusRuntimeApi";

const SUGGESTIONS = [
  "Deploy a Next.js SaaS starter with Stripe billing and auth",
  "Build a REST API with PostgreSQL and Redis caching",
  "Create a React dashboard with real-time WebSocket data",
  "Set up a Python FastAPI microservice with Docker",
];

export function CommandBar() {
  const { running, start, reset, completed } = useStore((s) => ({
    running: s.running,
    start: s.start,
    reset: s.reset,
    completed: s.completed,
  }));
  const simulationMode = useSettingsStore((s) => s.simulationMode);
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl);

  const [prompt, setPrompt] = useState("");
  const [focused, setFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const canSubmit = prompt.trim().length > 3 && !running;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const value = prompt.trim();
    setErrorMessage(null);

    try {
      if (simulationMode) {
        start(value);
      } else {
        const live = await startLiveRun(value, apiBaseUrl);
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

        start(value, mission);

        if (live.checkout.checkoutUrl) {
          window.open(live.checkout.checkoutUrl, "_blank", "noopener,noreferrer");
        }
      }
      setShowSuggestions(false);
    } catch (error) {
      setErrorMessage((error as Error).message || "Mission start failed");
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") setShowSuggestions(false);
  };

  return (
    <div className="relative">
      {errorMessage && (
        <div className="mb-2 rounded-xl px-3 py-2 text-[11px] font-mono"
          style={{ background: "rgba(239,68,68,0.12)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.3)" }}>
          {errorMessage}
        </div>
      )}
      <motion.div
        animate={{
          boxShadow: focused
            ? "0 0 0 1px rgba(0,180,216,0.3), 0 0 30px rgba(0,180,216,0.1)"
            : "0 0 0 1px rgba(255,255,255,0.06)",
        }}
        transition={{ duration: 0.2 }}
        className="flex items-center gap-3 rounded-2xl px-4 py-3"
        style={{
          background: "rgba(14,16,21,0.95)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Prompt indicator */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{
              background: running ? "rgba(0,180,216,0.1)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${running ? "rgba(0,180,216,0.3)" : "rgba(255,255,255,0.06)"}`,
            }}
          >
            {running ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#00b4d8" strokeWidth="2.5">
                  <path d="M21 12a9 9 0 11-6.219-8.56" />
                </svg>
              </motion.div>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4a4f62" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            )}
          </div>
          <span className="text-[11px] font-mono text-[#4a4f62]">forge</span>
          <span className="text-[11px] font-mono text-[#4a4f62]">/</span>
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setShowSuggestions(e.target.value.length === 0 && focused);
          }}
          onFocus={() => {
            setFocused(true);
            if (prompt.length === 0) setShowSuggestions(true);
          }}
          onBlur={() => {
            setFocused(false);
            setTimeout(() => setShowSuggestions(false), 150);
          }}
          onKeyDown={handleKey}
          disabled={running}
          placeholder="Describe what to build and deploy…"
          className="flex-1 bg-transparent outline-none text-[13px] font-body placeholder:text-[#4a4f62] text-[#f0f2f5] disabled:opacity-50"
        />

        {/* Right controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {(running || completed) && (
            <button
              onClick={reset}
              className="text-[11px] font-mono text-[#4a4f62] hover:text-[#8b90a0] transition-colors px-2 py-1 rounded-lg hover:bg-white/[0.04]"
            >
              Reset
            </button>
          )}
          <motion.button
            whileHover={canSubmit ? { scale: 1.02 } : {}}
            whileTap={canSubmit ? { scale: 0.97 } : {}}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-semibold font-display transition-all duration-300"
            style={{
              background: canSubmit
                ? "linear-gradient(135deg, #00b4d8, #0077b6)"
                : "rgba(255,255,255,0.04)",
              color: canSubmit ? "#fff" : "#4a4f62",
              border: `1px solid ${canSubmit ? "transparent" : "rgba(255,255,255,0.06)"}`,
              cursor: canSubmit ? "pointer" : "not-allowed",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            Deploy
          </motion.button>
        </div>
      </motion.div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 rounded-2xl overflow-hidden z-50"
            style={{
              top: "100%",
              background: "rgba(14,16,21,0.98)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            }}
          >
            <div className="px-4 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase">
                Recent Deployments
              </span>
            </div>
            {SUGGESTIONS.map((s, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  setPrompt(s);
                  setShowSuggestions(false);
                  inputRef.current?.focus();
                }}
                className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-white/[0.03] transition-colors"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4a4f62" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
                <span className="text-[12px] text-[#8b90a0]">{s}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
