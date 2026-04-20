import { motion } from "framer-motion";

interface LoadingStateProps {
  rows?: number;
  className?: string;
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 py-2">
      <div
        className="h-8 w-8 rounded-lg flex-shrink-0"
        style={{ background: "rgba(255,255,255,0.04)", animation: "shimmer 2s linear infinite" }}
      />
      <div className="flex-1 space-y-1.5">
        <div className="h-2.5 rounded-full" style={{ background: "rgba(255,255,255,0.04)", width: "60%", animation: "shimmer 2s linear infinite" }} />
        <div className="h-2 rounded-full" style={{ background: "rgba(255,255,255,0.03)", width: "40%", animation: "shimmer 2s linear infinite" }} />
      </div>
      <div className="h-5 w-16 rounded-full" style={{ background: "rgba(255,255,255,0.03)", animation: "shimmer 2s linear infinite" }} />
    </div>
  );
}

export function LoadingState({ rows = 4, className }: LoadingStateProps) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={className}>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </motion.div>
  );
}

export function SpinnerIcon({ size = 16, color = "#4a4f62" }: { size?: number; color?: string }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      animate={{ rotate: 360 }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
    >
      <path d="M21 12a9 9 0 11-6.219-8.56" />
    </motion.svg>
  );
}
