import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function GlitchCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let raf: number;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.02;

      // Horizontal glitch lines
      for (let i = 0; i < 6; i++) {
        const y = Math.sin(t * 0.7 + i * 1.4) * canvas.height * 0.4 + canvas.height * 0.5;
        const alpha = 0.04 + Math.sin(t + i) * 0.02;
        ctx.fillStyle = `rgba(0,229,255,${alpha})`;
        ctx.fillRect(0, y, canvas.width, 1 + Math.random() * 2);
      }

      // Scanline grid
      if (Math.random() > 0.96) {
        const x = Math.random() * canvas.width;
        ctx.fillStyle = "rgba(0,229,255,0.03)";
        ctx.fillRect(x, 0, 1, canvas.height);
      }

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="absolute inset-0 pointer-events-none" />;
}

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "#0a0b0e" }}
    >
      <GlitchCanvas />

      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,180,216,0.06) 0%, transparent 70%)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center max-w-lg px-6"
      >
        {/* 404 */}
        <motion.div
          className="font-display font-bold mb-2 select-none"
          style={{
            fontSize: 120,
            lineHeight: 1,
            background: "linear-gradient(135deg, rgba(0,229,255,0.15), rgba(0,180,216,0.08))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
          animate={{ opacity: [0.6, 1, 0.7, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          404
        </motion.div>

        <div className="text-[9px] font-mono text-[#4a4f62] tracking-[0.3em] uppercase mb-6">
          Agent Not Found
        </div>

        <h1 className="font-display font-bold text-[24px] text-[#f0f2f5] mb-3 tracking-tight">
          This route doesn't exist
        </h1>
        <p className="text-[14px] text-[#8b90a0] leading-relaxed mb-8">
          The page you're looking for has either been moved, deleted, or never deployed.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="px-6 py-2.5 rounded-xl font-display font-semibold text-[13px] text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg,#00b4d8,#0077b6)",
              boxShadow: "0 0 30px rgba(0,180,216,0.25)",
            }}
          >
            Open Console
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl font-medium text-[13px] text-[#8b90a0] hover:text-white transition-colors"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            Go Back
          </button>
        </div>

        {/* Error code */}
        <div className="mt-10 text-[9px] font-mono text-[#2a2e3f] tracking-wider">
          ERR_AGENT_NOT_DEPLOYED · LOCUS_FORGE_v1.0
        </div>
      </motion.div>
    </div>
  );
}
