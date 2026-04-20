import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  tag?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ tag, title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn("flex items-start justify-between mb-6", className)}
    >
      <div>
        {tag && (
          <div className="text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest mb-1.5">
            {tag}
          </div>
        )}
        <h1 className="font-display font-bold text-[20px] text-[#f0f2f5] tracking-tight leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] text-[#8b90a0] mt-1 max-w-lg leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0 ml-6">{actions}</div>}
    </motion.div>
  );
}
