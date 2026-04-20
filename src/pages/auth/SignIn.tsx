import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const validate = () => {
    if (!email) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email";
    if (!password) return "Password is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg0)" }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-[440px] flex-shrink-0 p-10 relative overflow-hidden"
        style={{ background: "var(--bg1)", borderRight: "1px solid var(--b1)" }}>
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-[120px] opacity-15"
          style={{ background: "radial-gradient(circle, #3b82f6, #6366f1)" }} />

        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
            </svg>
          </div>
          <span className="font-display font-bold text-[16px] text-white">Locus Forge</span>
        </Link>

        <div className="relative z-10 space-y-8">
          <div className="font-display font-bold text-[30px] leading-[1.15] text-white">
            Ship faster with<br />autonomous<br /><span className="grad-text">AI agents.</span>
          </div>
          <div className="space-y-5">
            {[
              { stat: "248+", label: "Deployments shipped this month" },
              { stat: "99.97%", label: "Agent uptime across all regions" },
              { stat: "$4,820", label: "USDC settled via programmable escrow" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-0.5 h-7 rounded-full" style={{ background: "var(--accent)" }} />
                <div>
                  <div className="font-display font-bold text-[20px] text-white">{s.stat}</div>
                  <div className="text-[12px] text-[var(--t2)]">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-[var(--t3)] relative z-10">© 2025 Locus Forge. All rights reserved.</p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-[360px]"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
              </svg>
            </div>
            <span className="font-display font-bold text-[15px]">Locus Forge</span>
          </div>

          <div className="mb-7">
            <h1 className="font-display font-bold text-[26px] text-white mb-1.5">Welcome back</h1>
            <p className="text-[13px] text-[var(--t2)]">Sign in to your Locus Forge account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 rounded-lg text-[12px] text-[#f87171]"
                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-[12px] font-medium text-[var(--t1)] mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="form-input"
                autoFocus
              />
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="text-[12px] font-medium text-[var(--t1)]">Password</label>
                <button type="button" className="text-[11px] hover:underline" style={{ color: "var(--accent)" }}>
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input pr-10"
                />
                <button type="button" onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--t2)] hover:text-[var(--t1)]">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    {showPw
                      ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                      : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                    }
                  </svg>
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-lg w-full justify-center"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", border: "none", marginTop: 8 }}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="block w-4 h-4 border-2 rounded-full"
                    style={{ borderColor: "rgba(255,255,255,0.2)", borderTopColor: "white" }}
                  />
                  Signing in…
                </span>
              ) : "Sign in →"}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: "1px solid var(--b1)" }} />
            </div>
            <div className="relative flex justify-center text-[11px] text-[var(--t2)]">
              <span className="px-3" style={{ background: "var(--bg0)" }}>or</span>
            </div>
          </div>

          <button onClick={() => navigate("/dashboard")} className="btn btn-ghost w-full justify-center" style={{ height: 40 }}>
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-[12px] text-[var(--t2)] mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>Sign up free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
