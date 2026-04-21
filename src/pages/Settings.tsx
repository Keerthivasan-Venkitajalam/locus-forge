import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import { Btn } from "@/components/shared/Btn";
import { useSettingsStore } from "@/store/settingsStore";
import { useStore } from "@/store/sim";
import { config } from "@/config/config";

function Toggle({ on, onChange, label, description }: { on: boolean; onChange: () => void; label: string; description?: string }) {
  return (
    <div className="flex items-start justify-between py-3.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <div>
        <div className="text-[12px] text-[#f0f2f5]">{label}</div>
        {description && <div className="text-[10px] text-[#4a4f62] mt-0.5 max-w-sm">{description}</div>}
      </div>
      <button
        onClick={onChange}
        className="relative flex-shrink-0 ml-6 w-9 h-5 rounded-full transition-all duration-300"
        style={{
          background: on ? "linear-gradient(135deg,#00b4d8,#0077b6)" : "rgba(255,255,255,0.08)",
          border: `1px solid ${on ? "rgba(0,180,216,0.4)" : "rgba(255,255,255,0.1)"}`,
        }}
      >
        <motion.div
          animate={{ x: on ? 16 : 2 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }}
        />
      </button>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder, mono }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; mono?: boolean }) {
  return (
    <div className="py-3.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <div className="text-[11px] font-mono text-[#4a4f62] uppercase tracking-wider mb-2">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2 rounded-xl text-[12px] text-[#f0f2f5] placeholder:text-[#4a4f62] outline-none transition-all ${mono ? "font-mono" : ""}`}
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      />
    </div>
  );
}

export default function SettingsPage() {
  const {
    simulationMode, toggleSimulation,
    apiBaseUrl, setApiBaseUrl,
    wsUrl, setWsUrl,
    notificationsEnabled, toggleNotifications,
    soundEnabled, toggleSound,
    resetDemo,
  } = useSettingsStore();

  const { reset: resetSim } = useStore();
  const [resetConfirm, setResetConfirm] = useState(false);

  const handleReset = () => {
    if (!resetConfirm) { setResetConfirm(true); return; }
    resetSim();
    resetDemo();
    setResetConfirm(false);
  };

  return (
    <div className="p-6">
      <PageHeader
        tag="System"
        title="Settings"
        subtitle="Configure environment, connections, and simulation behaviour."
      />

      <div className="grid grid-cols-2 gap-4">
        {/* Connection */}
        <Panel>
          <PanelHeader tag="Connection" title="API & WebSocket" />
          <TextInput label="API Base URL" value={apiBaseUrl} onChange={setApiBaseUrl} placeholder="https://your-backend.com" mono />
          <TextInput label="WebSocket URL" value={wsUrl} onChange={setWsUrl} placeholder="wss://your-backend.com/ws" mono />
          <div className="pt-3">
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <div className={`w-1.5 h-1.5 rounded-full ${simulationMode ? "bg-[#f59e0b]" : "bg-[#34d399]"}`} />
              <span className="text-[#4a4f62]">
                Mode: <span style={{ color: simulationMode ? "#f59e0b" : "#34d399" }}>
                  {simulationMode ? "Simulation" : "Live"}
                </span>
              </span>
            </div>
          </div>
        </Panel>

        {/* Mode & Behaviour */}
        <Panel>
          <PanelHeader tag="Behaviour" title="Runtime Options" />
          <Toggle on={simulationMode} onChange={toggleSimulation} label="Simulation Mode" description="Run the full 13-second demo simulation without a live backend." />
          <Toggle on={notificationsEnabled} onChange={toggleNotifications} label="Notifications" description="Show browser notifications for key agent events." />
          <Toggle on={soundEnabled} onChange={toggleSound} label="Sound Effects" description="Play subtle audio cues on agent state changes." />
        </Panel>

        {/* App Info */}
        <Panel>
          <PanelHeader tag="About" title="Application Info" />
          <div className="space-y-2.5">
            {[
              { label: "Version",    value: config.appVersion },
              { label: "AI Model",   value: config.aiModel },
              { label: "Network",    value: config.network },
              { label: "Chain ID",   value: config.chainId.toString() },
              { label: "Build",      value: "Vite + React 18 + TS" },
              { label: "Animation",  value: "Framer Motion 12" },
              { label: "State",      value: "Zustand 5" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <span className="text-[11px] font-mono text-[#4a4f62] uppercase tracking-wider">{row.label}</span>
                <span className="text-[11px] font-mono text-[#8b90a0]">{row.value}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Danger zone */}
        <Panel>
          <PanelHeader tag="Danger Zone" title="Reset" />
          <p className="text-[11px] text-[#4a4f62] mb-4 leading-relaxed">
            Resets all simulation state, logs, transactions, and wallet balances back to their initial values.
            This cannot be undone.
          </p>
          <Btn
            variant={resetConfirm ? "danger" : "ghost"}
            size="md"
            onClick={handleReset}
            icon={
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.65"/>
              </svg>
            }
          >
            {resetConfirm ? "Confirm Reset?" : "Reset Demo State"}
          </Btn>
          {resetConfirm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
              <button onClick={() => setResetConfirm(false)} className="text-[10px] font-mono text-[#4a4f62] hover:text-[#8b90a0] transition-colors">
                Cancel
              </button>
            </motion.div>
          )}
        </Panel>
      </div>
    </div>
  );
}
