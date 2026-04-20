import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PanelProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
  animate?: boolean;
  delay?: number;
}

export function Panel({ children, className, padding = true, animate = true, delay = 0 }: PanelProps) {
  const base = cn(
    "rounded-2xl",
    padding && "p-5",
    className
  );
  const style = {
    background: "rgba(14,16,21,0.85)",
    border: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(16px)",
  };

  if (!animate) return <div className={base} style={style}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={base}
      style={style}
    >
      {children}
    </motion.div>
  );
}

interface PanelHeaderProps {
  tag?: string;
  title?: string;
  right?: React.ReactNode;
  className?: string;
}

export function PanelHeader({ tag, title, right, className }: PanelHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      <div>
        {tag && <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-0.5">{tag}</div>}
        {title && <div className="font-display font-semibold text-[13px] text-[#f0f2f5]">{title}</div>}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}
