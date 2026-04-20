import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md";
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Btn({ variant = "ghost", size = "sm", loading, icon, children, className, disabled, ...props }: BtnProps) {
  const variants = {
    primary: { background: "linear-gradient(135deg,#00b4d8,#0077b6)", color: "#fff", border: "none" },
    ghost: { background: "rgba(255,255,255,0.04)", color: "#8b90a0", border: "1px solid rgba(255,255,255,0.06)" },
    outline: { background: "transparent", color: "#4fc3f7", border: "1px solid rgba(79,195,247,0.3)" },
    danger: { background: "rgba(248,113,113,0.08)", color: "#f87171", border: "1px solid rgba(248,113,113,0.2)" },
  };

  const sizes = {
    sm: "px-3 py-1.5 text-[11px] rounded-lg",
    md: "px-4 py-2 text-[12px] rounded-xl",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.97 }}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center gap-1.5 font-display font-semibold transition-opacity cursor-pointer",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        sizes[size],
        className
      )}
      style={variants[variant]}
      {...(props as any)}
    >
      {loading ? (
        <motion.svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>
          <path d="M21 12a9 9 0 11-6.219-8.56"/>
        </motion.svg>
      ) : icon}
      {children}
    </motion.button>
  );
}
