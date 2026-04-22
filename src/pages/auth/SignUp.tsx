import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useAuth } from "@/context/AuthContext";

export default function SignUp() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    if (!agreed) e.terms = "You must accept the terms";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await signup(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "Signup failed" });
      setLoading(false);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const pwStrength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 10 ? 2
    : /[A-Z]/.test(form.password) && /[0-9]/.test(form.password) ? 4 : 3;

  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][pwStrength];
  const strengthColor = ["", "#ef4444", "#f59e0b", "#3b82f6", "#10b981"][pwStrength];

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--bg0)" }}>
      <div className="w-full max-w-[420px]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <div className="flex justify-center mb-8">
            <BrandLogo compact />
          </div>

          <div className="mb-7 text-center">
            <h1 className="font-display font-bold text-[26px] text-white mb-1.5">Create your account</h1>
            <p className="text-[13px] text-[var(--t2)]">Start shipping with autonomous agents today.</p>
          </div>

          <div className="rounded-2xl p-6" style={{ background: "var(--bg1)", border: "1px solid var(--b1)" }}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errors.submit && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 rounded-lg text-[12px] text-[#f87171]"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {errors.submit}
                </motion.div>
              )}
              {/* Name */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--t1)] mb-1.5">Full name</label>
                <input value={form.name} onChange={set("name")} placeholder="Alex Morgan" className="form-input" autoFocus />
                {errors.name && <p className="text-[11px] text-[#f87171] mt-1">{errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--t1)] mb-1.5">Email address</label>
                <input type="email" value={form.email} onChange={set("email")} placeholder="you@company.com" className="form-input" />
                {errors.email && <p className="text-[11px] text-[#f87171] mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--t1)] mb-1.5">Password</label>
                <input type="password" value={form.password} onChange={set("password")} placeholder="Min. 8 characters" className="form-input" />
                {form.password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex-1 h-1 rounded-full transition-all"
                          style={{ background: i <= pwStrength ? strengthColor : "var(--bg4)" }} />
                      ))}
                    </div>
                    <p className="text-[10px] mt-1" style={{ color: strengthColor }}>{strengthLabel}</p>
                  </div>
                )}
                {errors.password && <p className="text-[11px] text-[#f87171] mt-1">{errors.password}</p>}
              </div>

              {/* Confirm */}
              <div>
                <label className="block text-[12px] font-medium text-[var(--t1)] mb-1.5">Confirm password</label>
                <div className="relative">
                  <input type="password" value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" className="form-input pr-9" />
                  {form.confirm.length > 0 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2">
                      {form.confirm === form.password
                        ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      }
                    </span>
                  )}
                </div>
                {errors.confirm && <p className="text-[11px] text-[#f87171] mt-1">{errors.confirm}</p>}
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => setAgreed((v) => !v)}
                  className="w-4 h-4 rounded flex-shrink-0 mt-0.5 flex items-center justify-center transition-all"
                  style={{
                    background: agreed ? "var(--accent)" : "transparent",
                    border: `1.5px solid ${agreed ? "var(--accent)" : "var(--b2)"}`,
                  }}
                >
                  {agreed && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                </button>
                <span className="text-[11px] text-[var(--t2)]">
                  I agree to the{" "}
                  <a href="#" className="hover:underline" style={{ color: "var(--accent)" }}>Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" className="hover:underline" style={{ color: "var(--accent)" }}>Privacy Policy</a>
                </span>
              </div>
              {errors.terms && <p className="text-[11px] text-[#f87171] -mt-2">{errors.terms}</p>}

              <button type="submit" disabled={loading} className="btn btn-lg w-full justify-center"
                style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", border: "none", marginTop: 4 }}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="block w-4 h-4 border-2 rounded-full"
                      style={{ borderColor: "rgba(255,255,255,0.2)", borderTopColor: "white" }}
                    />
                    Creating account…
                  </span>
                ) : "Create account →"}
              </button>
            </form>
          </div>

          <p className="text-center text-[12px] text-[var(--t2)] mt-5">
            Already have an account?{" "}
            <Link to="/signin" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
