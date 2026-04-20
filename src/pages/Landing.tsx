import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";

// Canvas network background
function NetworkBg() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf: number;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    type P = { x: number; y: number; vx: number; vy: number; t: number };
    const pts: P[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      t: Math.random() * Math.PI * 2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.t += 0.012;
        if (p.x < 0 || p.x > c.width) p.vx *= -1;
        if (p.y < 0 || p.y > c.height) p.vy *= -1;
      });
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 150) {
          ctx.strokeStyle = `rgba(59,130,246,${(1 - d / 150) * 0.08})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
      pts.forEach((p) => {
        const a = Math.sin(p.t) * 0.4 + 0.6;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + Math.sin(p.t), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59,130,246,${a * 0.25})`; ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 pointer-events-none" />;
}

const STATS = [
  { value: "248+", label: "Deployments this month" },
  { value: "99.97%", label: "Agent uptime" },
  { value: "$4,820", label: "USDC settled" },
  { value: "11.4s", label: "Avg deploy time" },
];

const FEATURES = [
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
    title: "Architect Agent",
    subtitle: "Build & Deploy in 15s",
    desc: "Parses your prompt, generates production-grade code, provisions cloud infrastructure, and ships deployments automatically.",
    color: "#38bdf8",
    gradient: "from-[#38bdf8]/10",
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    title: "Assessor Agent",
    subtitle: "Zero-knowledge Security",
    desc: "Runs SAST/DAST on every deployment, audits 100% of dependencies, and signs a tamper-proof on-chain proof.",
    color: "#fbbf24",
    gradient: "from-[#fbbf24]/10",
  },
  {
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    title: "Escrow Agent",
    subtitle: "Programmable USDC Pay",
    desc: "Holds funds in programmable escrow. Releases bounties only after all cryptographic proofs are verified on-chain.",
    color: "#34d399",
    gradient: "from-[#34d399]/10",
  },
];

const STEPS = [
  { n: "01", title: "Describe",  desc: "Write a natural language prompt for what you want built.", color: "#3b82f6" },
  { n: "02", title: "Build",     desc: "Architect Agent generates code and provisions infrastructure.", color: "#8b5cf6" },
  { n: "03", title: "Audit",     desc: "Assessor Agent scans for vulnerabilities and signs an on-chain proof.", color: "#fbbf24" },
  { n: "04", title: "Pay",       desc: "Escrow Agent releases USDC only after all conditions are met.", color: "#34d399" },
];

const TESTIMONIALS = [
  { name: "Sarah Chen", role: "CTO, Fintech Startup", quote: "We shipped our entire API layer in 4 minutes. Locus Forge is the future of software delivery.", avatar: "SC" },
  { name: "Marcus Reed", role: "Founder, SaaS Co.", quote: "The security audit is genuinely better than our manual process. Zero critical findings in 48 deployments.", avatar: "MR" },
  { name: "Priya Anand", role: "Lead Engineer, Web3", quote: "The programmable escrow is the missing piece. Finally, agents that can pay each other without human sign-off.", avatar: "PA" },
];

const PRICING = [
  {
    name: "Starter",
    price: "$0",
    period: "/ mo",
    desc: "For individuals exploring autonomous deployment.",
    features: ["10 deployments/mo", "Architect Agent only", "Community support", "Public builds"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/ mo",
    desc: "For builders shipping real products.",
    features: ["500 deployments/mo", "All 3 agents", "Priority support", "Private builds", "Custom domains", "USDC escrow"],
    cta: "Start Pro trial",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$149",
    period: "/ mo",
    desc: "For teams moving fast at scale.",
    features: ["Unlimited deployments", "All 3 agents + custom", "Dedicated support", "SSO / SAML", "Audit logs", "SLA 99.99%"],
    cta: "Contact sales",
    highlighted: false,
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -40]);
  const heroO = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const FAQS = [
    { q: "What blockchains are supported?", a: "Currently Locus L2 (an EVM-compatible rollup). ETH mainnet, Base, and Arbitrum support coming Q2 2025." },
    { q: "Can I use my own cloud account?", a: "Yes — you can connect AWS, GCP, or Azure credentials and the Architect Agent will deploy to your own infrastructure." },
    { q: "Is the code generated by agents secure?", a: "Every deployment is automatically audited by the Assessor Agent before any funds are released from escrow." },
    { q: "How does billing work?", a: "You pay per deployment in USDC. Charges are transparent — each deployment shows cost before you confirm." },
  ];

  return (
    <div style={{ background: "var(--bg0)", color: "var(--t0)", overflowX: "hidden" }}>
      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 h-16"
        style={{ background: "rgba(7,8,9,0.85)", borderBottom: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(20px)" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
            </svg>
          </div>
          <span className="font-display font-bold text-[15px]">Locus Forge</span>
        </div>

        <div className="hidden md:flex items-center gap-7 text-[13px]" style={{ color: "var(--t2)" }}>
          {[["Features","#features"],["How it works","#how"],["Pricing","#pricing"],["Architecture","/architecture"]].map(([l,h]) =>
            h.startsWith("/")
              ? <Link key={l} to={h} className="hover:text-white transition-colors">{l}</Link>
              : <a key={l} href={h} className="hover:text-white transition-colors">{l}</a>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/signin" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link to="/signup" className="btn btn-primary btn-sm" style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)", border: "none" }}>
            Get started free
          </Link>
        </div>
      </motion.nav>

      {/* Hero */}
      <motion.section
        style={{ y: heroY, opacity: heroO }}
        className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden"
      >
        <NetworkBg />
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(59,130,246,0.07) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
          style={{ background: "linear-gradient(to top, var(--bg0), transparent)" }} />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)" }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-blink" />
            <span className="text-[11px] font-mono text-[#60a5fa] tracking-wider">Live on Locus L2 · Public Beta</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.8 }}
            className="font-display font-black leading-[0.95] tracking-[-0.04em] mb-6"
            style={{ fontSize: "clamp(48px,7.5vw,96px)" }}
          >
            <span style={{ color: "white" }}>Autonomous agents</span>
            <br />
            <span className="grad-text">that build, audit,</span>
            <br />
            <span style={{ color: "white" }}>and pay.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.6 }}
            className="text-[17px] mb-10 mx-auto max-w-xl leading-relaxed"
            style={{ color: "var(--t2)", fontWeight: 300 }}
          >
            Deploy production-grade software with zero human intervention.
            AI agents build, assess security, and settle payments — fully on-chain.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link to="/signup" className="btn btn-lg"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", border: "none", boxShadow: "0 0 40px rgba(59,130,246,0.3)", fontSize: 15, padding: "12px 28px", borderRadius: 12 }}>
              Start building free
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
            <Link to="/architecture" className="btn btn-ghost btn-lg" style={{ fontSize: 14, padding: "12px 24px", borderRadius: 12 }}>
              View Architecture
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="8" height="8" rx="1.5"/><rect x="14" y="2" width="8" height="8" rx="1.5"/><rect x="2" y="14" width="8" height="8" rx="1.5"/><path d="M14 18h8M18 14v8M10 6h4M12 2v4"/></svg>
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-8 mt-14"
          >
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display font-black text-[22px] grad-text-blue">{s.value}</div>
                <div className="text-[11px] mt-0.5" style={{ color: "var(--t2)" }}>{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Features */}
      <section id="features" className="py-28 px-6 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <div className="text-[11px] font-mono mb-3" style={{ color: "var(--t3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>The Agent Trio</div>
          <h2 className="font-display font-black text-[40px] tracking-tight text-white mb-3">Three agents, one mission.</h2>
          <p className="text-[15px] max-w-lg mx-auto" style={{ color: "var(--t2)" }}>
            Each agent is a specialist. Together they form a fully autonomous deployment pipeline.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl p-6 relative overflow-hidden cursor-default"
              style={{ background: "var(--bg1)", border: "1px solid var(--b1)", transition: "all 0.2s" }}
            >
              <div className="absolute top-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${f.color}50, transparent)` }} />
              <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center"
                style={{ background: `${f.color}12`, border: `1px solid ${f.color}25`, color: f.color }}>
                {f.icon}
              </div>
              <div className="font-display font-bold text-[17px] text-white mb-0.5">{f.title}</div>
              <div className="text-[11px] font-mono mb-3" style={{ color: f.color }}>{f.subtitle}</div>
              <p className="text-[13px] leading-relaxed" style={{ color: "var(--t2)" }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-6" style={{ background: "var(--bg1)", borderTop: "1px solid var(--b0)", borderBottom: "1px solid var(--b0)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <div className="text-[11px] font-mono mb-3" style={{ color: "var(--t3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>The Pipeline</div>
            <h2 className="font-display font-black text-[36px] tracking-tight text-white">Four steps. Zero friction.</h2>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-5">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-7 left-full w-full h-px -translate-x-1/2 z-0"
                    style={{ background: `linear-gradient(90deg, ${step.color}30, ${STEPS[i+1].color}30)` }} />
                )}
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 font-mono font-bold text-[13px]"
                    style={{ background: `${step.color}10`, border: `1px solid ${step.color}25`, color: step.color }}>
                    {step.n}
                  </div>
                  <div className="font-display font-bold text-[17px] text-white mb-2">{step.title}</div>
                  <p className="text-[12px] leading-relaxed" style={{ color: "var(--t2)" }}>{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <h2 className="font-display font-black text-[36px] tracking-tight text-white">Builders love it.</h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl p-5"
              style={{ background: "var(--bg1)", border: "1px solid var(--b1)" }}
            >
              <div className="text-[24px] mb-3" style={{ color: "var(--b3)" }}>"</div>
              <p className="text-[13px] leading-relaxed mb-5" style={{ color: "var(--t1)" }}>{t.quote}</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>{t.avatar}</div>
                <div>
                  <div className="text-[12px] font-semibold text-white">{t.name}</div>
                  <div className="text-[11px]" style={{ color: "var(--t3)" }}>{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6" style={{ background: "var(--bg1)", borderTop: "1px solid var(--b0)", borderBottom: "1px solid var(--b0)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <div className="text-[11px] font-mono mb-3" style={{ color: "var(--t3)", letterSpacing: "0.15em", textTransform: "uppercase" }}>Pricing</div>
            <h2 className="font-display font-black text-[36px] tracking-tight text-white">Simple, transparent pricing.</h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-4">
            {PRICING.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl p-6 relative overflow-hidden"
                style={{
                  background: plan.highlighted ? "rgba(59,130,246,0.06)" : "var(--bg2)",
                  border: `1px solid ${plan.highlighted ? "rgba(59,130,246,0.3)" : "var(--b1)"}`,
                }}
              >
                {plan.highlighted && (
                  <div className="absolute top-4 right-4 badge badge-blue text-[10px]">Most popular</div>
                )}
                <div className="font-display font-semibold text-[14px] text-white mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="font-display font-black text-[32px] text-white">{plan.price}</span>
                  <span className="text-[13px]" style={{ color: "var(--t2)" }}>{plan.period}</span>
                </div>
                <p className="text-[12px] mb-5" style={{ color: "var(--t2)" }}>{plan.desc}</p>
                <div className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-[12px]" style={{ color: "var(--t1)" }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      {f}
                    </div>
                  ))}
                </div>
                <Link to="/signup"
                  className="btn w-full justify-center"
                  style={{
                    background: plan.highlighted ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "var(--bg3)",
                    color: plan.highlighted ? "white" : "var(--t0)",
                    border: plan.highlighted ? "none" : "1px solid var(--b2)",
                    height: 40, borderRadius: 10, fontSize: 13, fontWeight: 600,
                  }}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
          <h2 className="font-display font-black text-[32px] tracking-tight text-white">Frequently asked.</h2>
        </motion.div>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <button
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                className="w-full flex items-center justify-between p-4 rounded-xl text-left transition-colors"
                style={{ background: activeFaq === i ? "var(--bg2)" : "var(--bg1)", border: "1px solid var(--b1)" }}
              >
                <span className="text-[14px] font-medium text-white">{faq.q}</span>
                <motion.span animate={{ rotate: activeFaq === i ? 45 : 0 }} style={{ color: "var(--t2)", flexShrink: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </motion.span>
              </button>
              <AnimatePresence>
                {activeFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 py-3 text-[13px] leading-relaxed" style={{ color: "var(--t2)" }}>
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-2xl mx-auto">
          <h2 className="font-display font-black text-[44px] tracking-tight text-white mb-4 leading-tight">
            Ready to forge?
          </h2>
          <p className="text-[16px] mb-8 max-w-lg mx-auto" style={{ color: "var(--t2)", fontWeight: 300 }}>
            Your autonomous machine economy, running at production scale.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/signup" className="btn btn-lg"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", border: "none", fontSize: 15, padding: "13px 32px", borderRadius: 12, boxShadow: "0 0 50px rgba(59,130,246,0.25)" }}>
              Start building free →
            </Link>
            <Link to="/signin" className="btn btn-ghost btn-lg" style={{ fontSize: 14, padding: "12px 24px", borderRadius: 12 }}>
              Sign in
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--b0)", padding: "28px 32px" }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
              </svg>
            </div>
            <span className="font-display font-bold text-[13px]">Locus Forge</span>
          </div>
          <div className="flex items-center gap-6 text-[12px]" style={{ color: "var(--t3)" }}>
            {[["Privacy","#"],["Terms","#"],["Security","#"],["Status","#"],["Docs","#"]].map(([l,h]) => (
              <a key={l} href={h} className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
          <div className="text-[11px] font-mono" style={{ color: "var(--t3)" }}>
            v1.0.0-beta · Locus L2
          </div>
        </div>
      </footer>
    </div>
  );
}
