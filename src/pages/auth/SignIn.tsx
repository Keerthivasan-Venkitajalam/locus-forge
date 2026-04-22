import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useAuth } from "@/context/AuthContext";

export default function SignIn() {
  const navigate = useNavigate();
  const { signin } = useAuth();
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
    try {
      await signin(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signin failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg0)" }}>
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-[440px] flex-shrink-0 p-10 relative overflow-hidden"
        style={{ background: "var(--bg1)", borderRight: "1px solid var(--b1)" }}>
        <div className="bg-grid absolute inset-0 opacity-30" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-[120px] opacity-15"
          style={{ background: "radial-gradient(circle, #3b82f6, #6366f1)" }} />

        <BrandLogo withTagline className="relative z-10" textClassName="text-white" />

        <div className="relative z-10">
          <div className="font-display font-bold text-[30px] leading-[1.15] text-white">
            Autonomous Software Factory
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
          <div className="lg:hidden mb-8 flex justify-center">
            <BrandLogo compact />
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

          <p className="text-center text-[12px] text-[var(--t2)] mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>Sign up free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
