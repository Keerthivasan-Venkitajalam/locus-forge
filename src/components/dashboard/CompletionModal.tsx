import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/sim";

export function CompletionModal() {
  const { completed, dismissComplete, totalSpent } = useStore((s) => ({
    completed: s.completed,
    dismissComplete: s.dismissComplete,
    totalSpent: s.totalSpent,
  }));

  return (
    <AnimatePresence>
      {completed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={dismissComplete}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full mx-6 rounded-3xl overflow-hidden"
            style={{
              background: "rgba(14,16,21,0.98)",
              border: "1px solid rgba(52,211,153,0.2)",
              boxShadow: "0 0 80px rgba(52,211,153,0.1), 0 40px 120px rgba(0,0,0,0.8)",
            }}
          >
            {/* Glow top */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-32 pointer-events-none"
              style={{
                background: "radial-gradient(ellipse, rgba(52,211,153,0.15) 0%, transparent 70%)",
              }}
            />

            <div className="relative z-10 p-8 text-center">
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
                style={{
                  background: "rgba(52,211,153,0.1)",
                  border: "1px solid rgba(52,211,153,0.3)",
                  boxShadow: "0 0 40px rgba(52,211,153,0.3)",
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </motion.div>

              <h2 className="font-display font-bold text-2xl text-[#f0f2f5] mb-2">
                Mission Complete
              </h2>
              <p className="text-[14px] text-[#8b90a0] mb-8 leading-relaxed">
                All agents settled. Deployment live, security verified, 
                and bounties released via programmable escrow.
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-8">
                {[
                  { label: "Spent", value: `$${totalSpent.toFixed(2)}` },
                  { label: "Agents", value: "3" },
                  { label: "Block", value: "#18.4M" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl p-3"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <div className="font-mono text-[15px] font-semibold text-[#34d399]">{s.value}</div>
                    <div className="text-[10px] font-mono text-[#4a4f62] uppercase tracking-wider mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              <button
                onClick={dismissComplete}
                className="w-full py-3 rounded-xl font-display font-semibold text-[14px] transition-all duration-200 hover:opacity-90"
                style={{
                  background: "linear-gradient(135deg, #34d399, #059669)",
                  color: "#001a0d",
                }}
              >
                Continue
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
