import { useState } from "react";
import { motion } from "framer-motion";
import { MOCK_NOTIFICATIONS } from "@/data/mockData";

const TYPE_ICON: Record<string, React.ReactNode> = {
  success: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  error:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  warning: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  info:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

const TYPE_COLOR: Record<string, { bg: string; color: string }> = {
  success: { bg: "rgba(16,185,129,0.1)",  color: "#10b981" },
  error:   { bg: "rgba(239,68,68,0.1)",   color: "#ef4444" },
  warning: { bg: "rgba(245,158,11,0.1)",  color: "#f59e0b" },
  info:    { bg: "rgba(59,130,246,0.1)",  color: "#60a5fa" },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const unread = notifications.filter((n) => !n.read).length;

  const markAll = () => setNotifications((ns) => ns.map((n) => ({ ...n, read: true })));
  const markOne = (id: number) => setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n));
  const remove  = (id: number) => setNotifications((ns) => ns.filter((n) => n.id !== id));

  return (
    <div className="p-6 max-w-[700px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-[22px] text-white mb-1">Notifications</h1>
          <p className="text-[13px] text-[var(--t2)]">
            {unread > 0 ? <><span className="text-[var(--accent)]">{unread} unread</span> · </> : ""}
            {notifications.length} total
          </p>
        </div>
        {unread > 0 && (
          <button onClick={markAll} className="btn btn-ghost btn-sm">
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.map((n, i) => {
          const t = TYPE_COLOR[n.type] ?? TYPE_COLOR.info;
          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ delay: i * 0.04 }}
              className="card p-4 flex gap-3 cursor-pointer hover:bg-white/[0.02] transition-colors group"
              style={{ background: !n.read ? "rgba(59,130,246,0.03)" : "var(--bg2)" }}
              onClick={() => markOne(n.id)}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: t.bg, color: t.color }}>
                {TYPE_ICON[n.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-[var(--t0)]">{n.title}</span>
                    {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] flex-shrink-0" />}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[11px] text-[var(--t3)] font-mono">{n.time}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); remove(n.id); }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--t3)] hover:text-[var(--t1)]"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <p className="text-[12px] text-[var(--t2)] mt-0.5 leading-snug">{n.body}</p>
              </div>
            </motion.div>
          );
        })}

        {notifications.length === 0 && (
          <div className="card p-10 text-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{ background: "var(--bg3)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--t2)" strokeWidth="1.8">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <p className="text-[13px] text-[var(--t2)]">No notifications</p>
          </div>
        )}
      </div>
    </div>
  );
}
