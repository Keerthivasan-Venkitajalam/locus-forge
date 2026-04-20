import { motion } from "framer-motion";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: string;
  up?: boolean;
  color?: string;
  numeric?: boolean;
  className?: string;
  delay?: number;
}

export function MetricCard({ label, value, delta, up, color = "#4fc3f7", numeric = false, className, delay = 0 }: MetricCardProps) {
  const numericVal = typeof value === "number" ? value : 0;
  const animated = useCountUp(numeric ? numericVal : 0, 800);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={cn("rounded-xl p-4 relative overflow-hidden", className)}
      style={{
        background: "rgba(14,16,21,0.8)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-2">{label}</div>
      <div
        className="font-display font-bold text-[22px] tracking-tight leading-none mb-1"
        style={{ color }}
      >
        {numeric ? animated.toFixed(2) : value}
      </div>
      {delta && (
        <div className={cn("text-[10px] font-mono", up ? "text-[#34d399]" : up === false ? "text-[#f87171]" : "text-[#4a4f62]")}>
          {delta}
        </div>
      )}
    </motion.div>
  );
}
