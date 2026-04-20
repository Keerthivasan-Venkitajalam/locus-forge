import { useState } from "react";
import { motion } from "framer-motion";
import { MOCK_USER, MOCK_STATS } from "@/data/mockData";

export default function ProfilePage() {
  const [name, setName] = useState(MOCK_USER.name);
  const [email, setEmail] = useState(MOCK_USER.email);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaved(false);
    await new Promise((r) => setTimeout(r, 600));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-6 max-w-[760px]">
      <div className="mb-6">
        <h1 className="font-display font-bold text-[22px] text-white mb-1">Profile</h1>
        <p className="text-[13px] text-[var(--t2)]">Manage your personal account settings.</p>
      </div>

      <div className="space-y-4">
        {/* Avatar + basics */}
        <div className="card p-6">
          <div className="flex items-center gap-5 mb-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[22px] font-bold text-white"
                style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
                {MOCK_USER.avatar}
              </div>
              <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: "var(--bg3)", border: "1px solid var(--b2)" }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--t1)" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </button>
            </div>
            <div>
              <div className="font-display font-bold text-[16px] text-white">{MOCK_USER.name}</div>
              <div className="text-[12px] text-[var(--t2)]">{MOCK_USER.email}</div>
              <div className="flex items-center gap-2 mt-2">
                <span className="badge badge-blue">{MOCK_USER.plan}</span>
                <span className="badge badge-gray">{MOCK_USER.role}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[var(--t2)] mb-1.5">Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--t2)] mb-1.5">Email address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--t2)] mb-1.5">Team</label>
              <input defaultValue={MOCK_USER.team} className="form-input" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--t2)] mb-1.5">Role</label>
              <input defaultValue={MOCK_USER.role} className="form-input" readOnly style={{ opacity: 0.6, cursor: "not-allowed" }} />
            </div>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <button onClick={save} className="btn btn-primary">
              {saved
                ? <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Saved</>
                : "Save changes"
              }
            </button>
            <button className="btn btn-ghost">Cancel</button>
          </div>
        </div>

        {/* Stats */}
        <div className="card p-5">
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-4">Account Stats</div>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Deployments", value: MOCK_STATS.deploymentsTotal.toString(), color: "#38bdf8" },
              { label: "Success Rate", value: `${MOCK_STATS.successRate}%`, color: "#10b981" },
              { label: "Total Spent",  value: `$${MOCK_STATS.totalSpent}`,  color: "var(--t0)" },
              { label: "Avg Time",     value: `${MOCK_STATS.avgDeployTime}s`, color: "#a78bfa" },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-display font-bold text-[18px]" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[10px] font-mono text-[var(--t3)] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Plan */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider">Current Plan</div>
            <button className="btn btn-outline btn-sm">Upgrade to Team</button>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-xl" style={{ background: "var(--bg2)", border: "1px solid var(--b1)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(59,130,246,0.1)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <div className="flex-1">
              <div className="font-display font-semibold text-[14px] text-white">Pro Plan</div>
              <div className="text-[12px] text-[var(--t2)] mt-0.5">$49/mo · Up to 500 deployments</div>
              <div className="flex gap-3 mt-2">
                {["500 deploys/mo", "All 3 agents", "Priority support", "Custom domains"].map((f) => (
                  <span key={f} className="text-[10px] text-[#10b981] flex items-center gap-1">
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Danger */}
        <div className="card p-5">
          <div className="text-[10px] font-mono text-[var(--t3)] uppercase tracking-wider mb-3">Danger Zone</div>
          <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.15)" }}>
            <div>
              <div className="text-[13px] font-medium text-[var(--t0)]">Delete account</div>
              <div className="text-[11px] text-[var(--t2)] mt-0.5">Permanently delete your account and all data.</div>
            </div>
            <button className="btn btn-danger btn-sm">Delete account</button>
          </div>
        </div>
      </div>
    </div>
  );
}
