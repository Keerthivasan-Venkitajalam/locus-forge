import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    id: "console",
    label: "Console",
    path: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
  },
  {
    id: "agents",
    label: "Agents",
    path: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
  {
    id: "ledger",
    label: "Ledger",
    path: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    path: "/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

export function NavRail() {
  const navigate = useNavigate();
  const [active, setActive] = useState("console");

  return (
    <div
      className="flex flex-col items-center py-5 gap-1"
      style={{
        width: 64,
        background: "rgba(10,11,14,0.95)",
        borderRight: "1px solid rgba(255,255,255,0.04)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Logo */}
      <button onClick={() => navigate("/")} className="mb-6 mt-1 group">
        <div className="relative w-8 h-8 mx-auto">
          <div className="absolute inset-0 rounded-full border border-[#00e5ff]/30 group-hover:border-[#00e5ff]/60 transition-colors" />
          <div className="absolute inset-[3px] rounded-full border border-[#00e5ff]/50 group-hover:border-[#00e5ff]/80 transition-colors" />
          <div className="absolute inset-[6px] rounded-full bg-[#00e5ff] group-hover:shadow-[0_0_12px_#00e5ff] transition-shadow" />
        </div>
      </button>

      {/* Nav items */}
      {NAV_ITEMS.map((item) => {
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            className="relative group w-full flex flex-col items-center py-3 px-1 rounded-lg mx-2 transition-colors"
            style={{
              color: isActive ? "#00e5ff" : "#4a4f62",
              background: isActive ? "rgba(0,229,255,0.06)" : "transparent",
            }}
          >
            {isActive && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                style={{ background: "#00e5ff" }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <span className={cn("transition-colors", isActive ? "text-[#00e5ff]" : "group-hover:text-[#8b90a0]")}>
              {item.icon}
            </span>
            <span className="text-[8px] font-mono mt-1 tracking-wide uppercase">{item.label}</span>
          </button>
        );
      })}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Status indicator */}
      <div className="flex flex-col items-center gap-1 mb-2">
        <div className="w-2 h-2 rounded-full bg-[#34d399] blink" />
        <span className="text-[7px] font-mono text-[#4a4f62]">L2</span>
      </div>
    </div>
  );
}
