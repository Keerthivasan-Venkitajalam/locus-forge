import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore, AgentKey, NodeState } from "@/store/sim";
import { cn } from "@/lib/utils";

const W = 900;
const H = 380;

// Radial triangular layout: top-center, bottom-left, bottom-right
const NODES = [
  {
    key: "architect" as AgentKey,
    label: "Architect",
    role: "Build & Deploy",
    color: "#4fc3f7",
    glow: "rgba(79,195,247,0.5)",
    x: 450,
    y: 70,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="2" width="9" height="9" rx="2" />
        <rect x="13" y="2" width="9" height="9" rx="2" />
        <rect x="2" y="13" width="9" height="9" rx="2" />
        <rect x="13" y="13" width="9" height="9" rx="2" />
      </svg>
    ),
  },
  {
    key: "assessor" as AgentKey,
    label: "Assessor",
    role: "Security & Audit",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.5)",
    x: 140,
    y: 290,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    key: "escrow" as AgentKey,
    label: "Escrow",
    role: "Programmable Pay",
    color: "#34d399",
    glow: "rgba(52,211,153,0.5)",
    x: 760,
    y: 290,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

// Cubic bezier path between two points, arcing inward
function arcPath(x1: number, y1: number, x2: number, y2: number, arc = 0.22): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  // Pull control point toward center of triangle
  const cx = 450;
  const cy = 230;
  const cpx = mx + (cx - mx) * arc;
  const cpy = my + (cy - my) * arc;
  return `M ${x1} ${y1} Q ${cpx} ${cpy} ${x2} ${y2}`;
}

const EDGES = [
  {
    id: "arch-assess",
    from: NODES[0],
    to: NODES[1],
    flowKey: "architectAssessor" as const,
    gradId: "g-arch-assess",
  },
  {
    id: "assess-escrow",
    from: NODES[1],
    to: NODES[2],
    flowKey: "assessorEscrow" as const,
    gradId: "g-assess-escrow",
  },
  {
    id: "escrow-arch",
    from: NODES[2],
    to: NODES[0],
    flowKey: "escrowPayment" as const,
    gradId: "g-escrow-arch",
  },
];

function Particle({ path, color, delay = 0 }: { path: string; color: string; delay?: number }) {
  return (
    <motion.circle
      r={3.5}
      fill={color}
      filter={`drop-shadow(0 0 6px ${color})`}
      initial={{ offsetDistance: "0%" }}
      animate={{ offsetDistance: "100%" }}
      transition={{ duration: 2.2, repeat: Infinity, ease: "linear", delay }}
      style={{ offsetPath: `path("${path}")` } as React.CSSProperties}
    />
  );
}

function Edge({
  edge,
  active,
}: {
  edge: typeof EDGES[0];
  active: boolean;
}) {
  const path = arcPath(edge.from.x, edge.from.y, edge.to.x, edge.to.y);
  return (
    <g>
      {/* Base dashed track */}
      <path
        d={path}
        fill="none"
        stroke="rgba(255,255,255,0.05)"
        strokeWidth={1.5}
        strokeDasharray="6 6"
      />
      {/* Active glow path */}
      <AnimatePresence>
        {active && (
          <>
            <motion.path
              d={path}
              fill="none"
              stroke={`url(#${edge.gradId})`}
              strokeWidth={2}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ opacity: 0, pathLength: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              style={{ filter: `drop-shadow(0 0 8px ${edge.from.color}80)` }}
            />
            <Particle path={path} color={edge.from.color} delay={0} />
            <Particle path={path} color={edge.to.color} delay={1.1} />
          </>
        )}
      </AnimatePresence>
    </g>
  );
}

function NodeCircle({
  node,
  state,
  nodeLabels,
}: {
  node: typeof NODES[0];
  state: NodeState;
  nodeLabels: { id: number; text: string }[];
}) {
  const active = state === "active";
  const error = state === "error";

  return (
    <div
      className="absolute"
      style={{
        left: `${(node.x / W) * 100}%`,
        top: `${(node.y / H) * 100}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <motion.div
        animate={
          active
            ? { scale: [1, 1.07, 1] }
            : error
            ? { x: [0, -4, 4, -2, 2, 0] }
            : { scale: 1 }
        }
        transition={
          active
            ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
            : error
            ? { duration: 0.35, repeat: Infinity }
            : { duration: 0.3 }
        }
        className="relative"
      >
        {/* Outer pulse ring */}
        {active && (
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              inset: -12,
              border: `1px solid ${node.color}`,
              borderRadius: "50%",
            }}
            animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
          />
        )}

        {/* Second pulse ring - offset */}
        {active && (
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              inset: -20,
              border: `1px solid ${node.color}50`,
              borderRadius: "50%",
            }}
            animate={{ scale: [1, 1.4], opacity: [0.3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
          />
        )}

        {/* Main node */}
        <div
          className="relative w-[72px] h-[72px] rounded-full flex items-center justify-center transition-all duration-500"
          style={{
            background: active
              ? `radial-gradient(circle, ${node.color}20 0%, ${node.color}05 100%)`
              : error
              ? "rgba(248,113,113,0.1)"
              : "rgba(22,24,32,0.9)",
            border: `1px solid ${active ? node.color + "60" : error ? "#f8717140" : "rgba(255,255,255,0.08)"}`,
            boxShadow: active
              ? `0 0 30px ${node.glow}, 0 0 60px ${node.glow}40, inset 0 0 20px ${node.color}08`
              : error
              ? "0 0 30px rgba(248,113,113,0.4)"
              : "none",
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              color: active ? node.color : error ? "#f87171" : "#4a4f62",
              transition: "color 0.4s",
            }}
          >
            {node.icon}
          </div>
        </div>
      </motion.div>

      {/* Label below */}
      <div className="mt-4 text-center pointer-events-none">
        <div
          className="text-[12px] font-display font-semibold transition-colors duration-300"
          style={{ color: active ? node.color : "#8b90a0" }}
        >
          {node.label}
        </div>
        <div className="text-[10px] font-mono text-[#4a4f62] mt-0.5 tracking-wider uppercase">
          {node.role}
        </div>
      </div>

      {/* Floating labels */}
      <AnimatePresence>
        {nodeLabels.map((l, i) => (
          <motion.div
            key={l.id}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: -56 - i * 28, scale: 1 }}
            exit={{ opacity: 0, y: -80, scale: 0.85 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap pointer-events-none"
            style={{
              background: `${node.color}12`,
              border: `1px solid ${node.color}40`,
              borderRadius: 999,
              padding: "3px 10px",
              color: node.color,
              fontSize: 10,
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 500,
            }}
          >
            {l.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function AgentGraph() {
  const agents = useStore((s) => s.agents);
  const flows = useStore((s) => s.flows);
  const labels = useStore((s) => s.labels);
  const paymentRipple = useStore((s) => s.paymentRipple);
  const escrowNode = NODES[2];

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "rgba(10,11,14,0.8)",
        borderRadius: 20,
        border: "1px solid rgba(255,255,255,0.05)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-5 pb-3">
        <div>
          <div className="text-[10px] font-mono text-[#4a4f62] tracking-widest uppercase mb-1">
            Agent Mesh
          </div>
          <div className="font-display font-semibold text-[15px] text-[#f0f2f5]">
            Autonomous Orchestration
          </div>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-mono text-[#4a4f62]">
          {NODES.map((n) => (
            <div key={n.key} className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full transition-all duration-500"
                style={{
                  background: agents[n.key] === "active" ? n.color : "#2a2e3f",
                  boxShadow: agents[n.key] === "active" ? `0 0 6px ${n.color}` : "none",
                }}
              />
              <span style={{ color: agents[n.key] === "active" ? n.color : "#4a4f62" }}>
                {n.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 50%, black 20%, transparent 80%)",
        }}
      />

      {/* SVG layer */}
      <div className="relative" style={{ height: H }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {EDGES.map((e) => (
              <linearGradient key={e.gradId} id={e.gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={e.from.color} />
                <stop offset="100%" stopColor={e.to.color} />
              </linearGradient>
            ))}
            <radialGradient id="ripple-grad">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Edges */}
          {EDGES.map((edge) => (
            <Edge key={edge.id} edge={edge} active={flows[edge.flowKey]} />
          ))}

          {/* Payment ripple at escrow */}
          <AnimatePresence>
            {flows.escrowPayment && (
              <>
                <motion.circle
                  key={`ripple-${paymentRipple}`}
                  cx={escrowNode.x}
                  cy={escrowNode.y}
                  r={36}
                  fill="url(#ripple-grad)"
                  initial={{ scale: 0.5, opacity: 0.8 }}
                  animate={{ scale: 3.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.8, repeat: 3, ease: "easeOut" }}
                  style={{ transformOrigin: `${escrowNode.x}px ${escrowNode.y}px` }}
                />
                <motion.circle
                  key={`ripple2-${paymentRipple}`}
                  cx={escrowNode.x}
                  cy={escrowNode.y}
                  r={36}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth={1}
                  initial={{ scale: 0.5, opacity: 0.6 }}
                  animate={{ scale: 4, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, repeat: 2, ease: "easeOut", delay: 0.3 }}
                  style={{ transformOrigin: `${escrowNode.x}px ${escrowNode.y}px` }}
                />
              </>
            )}
          </AnimatePresence>
        </svg>

        {/* Node HTML overlay */}
        {NODES.map((node) => (
          <NodeCircle
            key={node.key}
            node={node}
            state={agents[node.key]}
            nodeLabels={labels.filter((l) => l.agent === node.key)}
          />
        ))}
      </div>
    </div>
  );
}
