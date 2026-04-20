import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, PanelHeader } from "@/components/shared/Panel";
import { MetricCard } from "@/components/shared/MetricCard";

// SVG bar chart component
function BarChart({ data, color, height = 80 }: { data: { label: string; value: number }[]; color: string; height?: number }) {
  const max = Math.max(...data.map((d) => d.value));
  const w = 480;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${height + 28}`} preserveAspectRatio="none">
      {data.map((d, i) => {
        const barW = (w / data.length) - 6;
        const barH = (d.value / max) * height;
        const x = i * (w / data.length) + 3;
        const y = height - barH;
        return (
          <g key={d.label}>
            <motion.rect
              x={x} y={y} width={barW} height={barH} rx="3"
              fill={color} opacity={0.7}
              initial={{ height: 0, y: height }}
              animate={{ height: barH, y }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: "easeOut" }}
            />
            <text x={x + barW / 2} y={height + 16} textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono" fill="#4a4f62">
              {d.label}
            </text>
            <text x={x + barW / 2} y={y - 3} textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono" fill={color}>
              {d.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Area chart
function AreaChart({ data, color, height = 80 }: { data: number[]; color: string; height?: number }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 480;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = height - ((v - min) / range) * (height - 8);
    return [x, y] as [number, number];
  });
  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const areaD = `${pathD} L ${w} ${height} L 0 ${height} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`area-grad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <motion.path
        d={areaD}
        fill={`url(#area-grad-${color.replace("#", "")})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      <motion.path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.5" fill={color} opacity={i === pts.length - 1 ? 1 : 0} />
      ))}
    </svg>
  );
}

const SPEND_DATA = [12.4, 18.2, 15.6, 22.8, 19.4, 28.1, 24.6, 31.2, 27.8, 35.4, 30.1, 42.8, 38.5, 47.2, 43.6, 52.1, 48.4, 58.6, 55.2, 64.8, 61.4, 72.3, 68.9, 78.4, 74.1, 84.6, 80.2, 91.4, 87.6, 124.6];
const TX_VOL = [4, 6, 5, 8, 7, 11, 9, 13, 11, 15, 12, 18];
const DEPLOY_DATA = [
  { label: "W1", value: 8 },
  { label: "W2", value: 14 },
  { label: "W3", value: 11 },
  { label: "W4", value: 18 },
  { label: "W5", value: 15 },
  { label: "W6", value: 22 },
];
const BOUNTY_DATA = [
  { label: "W1", value: 18 },
  { label: "W2", value: 26 },
  { label: "W3", value: 22 },
  { label: "W4", value: 36 },
  { label: "W5", value: 30 },
  { label: "W6", value: 44 },
];

export default function ReportsPage() {
  return (
    <div className="p-6">
      <PageHeader
        tag="Analytics"
        title="Reports"
        subtitle="Spend trends, deployment metrics, transaction volume, and agent performance."
      />

      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <MetricCard label="Total Spend (MTD)" value="$124.60" delta="+$18.40 vs last month" up={false} color="#4fc3f7" />
        <MetricCard label="Deployments" value="88" delta="+33 this week" up color="#34d399" />
        <MetricCard label="Tx Volume" value="$4,820" delta="+$640" up color="#f0f2f5" />
        <MetricCard label="Bounties Paid" value="$248" delta="+$48" up color="#34d399" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Panel>
          <PanelHeader tag="Spend Trend" title="30-Day Cumulative Spend" right={<span className="text-[10px] font-mono text-[#34d399]">$124.60 total</span>} />
          <AreaChart data={SPEND_DATA} color="#4fc3f7" height={100} />
          <div className="flex justify-between mt-2 text-[9px] font-mono text-[#4a4f62]">
            <span>30 days ago</span><span>Today</span>
          </div>
        </Panel>

        <Panel>
          <PanelHeader tag="Transaction Volume" title="Monthly Transaction Count" right={<span className="text-[10px] font-mono text-[#4fc3f7]">12 months</span>} />
          <AreaChart data={TX_VOL} color="#34d399" height={100} />
          <div className="flex justify-between mt-2 text-[9px] font-mono text-[#4a4f62]">
            <span>Jan</span><span>Dec</span>
          </div>
        </Panel>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Panel>
          <PanelHeader tag="Infrastructure" title="Deployments per Week" />
          <BarChart data={DEPLOY_DATA} color="#4fc3f7" />
        </Panel>

        <Panel>
          <PanelHeader tag="Finance" title="Bug Bounties per Week (USDC)" />
          <BarChart data={BOUNTY_DATA} color="#34d399" />
        </Panel>
      </div>

      {/* Agent performance table */}
      <Panel padding={false}>
        <div className="p-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <PanelHeader tag="Performance" title="Agent Efficiency Metrics" />
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              {["Agent", "Tasks", "Avg Time", "Success Rate", "Total Spend", "Uptime"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 text-[9px] font-mono text-[#4a4f62] uppercase tracking-widest font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { agent: "Architect", color: "#4fc3f7", tasks: 248, time: "11.4s", rate: "98.4%", spend: "$224.20", uptime: "99.97%" },
              { agent: "Assessor",  color: "#f59e0b", tasks: 231, time: "8.2s",  rate: "99.1%", spend: "$42.30",  uptime: "99.91%" },
              { agent: "Escrow",    color: "#34d399", tasks: 248, time: "1.4s",  rate: "99.97%", spend: "$0.00",  uptime: "100%"   },
            ].map((row, i) => (
              <motion.tr
                key={row.agent}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="hover:bg-white/[0.02] transition-colors"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.025)" }}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: row.color }} />
                    <span className="text-[12px] text-[#f0f2f5]">{row.agent} Agent</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#8b90a0]">{row.tasks}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#8b90a0]">{row.time}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#34d399]">{row.rate}</td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#8b90a0]">{row.spend}</td>
                <td className="px-4 py-3 font-mono text-[11px]" style={{ color: row.uptime === "100%" ? "#34d399" : "#f0f2f5" }}>{row.uptime}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
