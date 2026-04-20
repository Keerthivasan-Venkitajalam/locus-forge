import { useState, useRef, useEffect } from "react";
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MOCK_USER, MOCK_NOTIFICATIONS } from "@/data/mockData";
import { cn } from "@/lib/utils";

// ── Icons ─────────────────────────────────────────────────────────
const Icon = {
  dashboard:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  console:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>,
  agents:       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  projects:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
  deployments:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
  activity:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  transactions: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  payments:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>,
  reports:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  settings:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  architecture: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="2" width="8" height="8" rx="1.5"/><rect x="14" y="2" width="8" height="8" rx="1.5"/><rect x="2" y="14" width="8" height="8" rx="1.5"/><path d="M14 18h8M18 14v8M10 6h4M12 2v4M6 10v4"/></svg>,
  notifications: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  profile:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  chevron:      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
  menu:         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  search:       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  bell:         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  x:            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  check:        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  externalLink: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>,
  logout:       <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { path: "/dashboard",    label: "Dashboard",     icon: Icon.dashboard },
      { path: "/console",      label: "Console",        icon: Icon.console },
      { path: "/agents",       label: "Agents",         icon: Icon.agents },
      { path: "/projects",     label: "Projects",       icon: Icon.projects },
    ],
  },
  {
    label: "Infrastructure",
    items: [
      { path: "/deployments",  label: "Deployments",   icon: Icon.deployments },
      { path: "/activity",     label: "Activity",       icon: Icon.activity },
      { path: "/architecture", label: "Architecture",   icon: Icon.architecture },
    ],
  },
  {
    label: "Finance",
    items: [
      { path: "/payments",     label: "Payments",       icon: Icon.payments },
      { path: "/transactions", label: "Ledger",         icon: Icon.transactions },
      { path: "/reports",      label: "Reports",        icon: Icon.reports },
    ],
  },
];

// Notification bell with dropdown
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const typeStyle: Record<string, string> = {
    success: "text-[#34d399]", error: "text-[#f87171]", warning: "text-[#fbbf24]", info: "text-[#60a5fa]",
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
        style={{ background: open ? "var(--b1)" : "transparent", color: "var(--t1)" }}
      >
        {Icon.bell}
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 w-80 rounded-xl overflow-hidden z-50"
            style={{ background: "var(--bg2)", border: "1px solid var(--b2)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid var(--b1)" }}>
              <span className="font-display font-semibold text-[13px]">Notifications</span>
              {unread > 0 && <span className="badge badge-blue">{unread} new</span>}
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
              {MOCK_NOTIFICATIONS.map((n) => (
                <div
                  key={n.id}
                  className="flex gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02] cursor-pointer"
                  style={{ borderBottom: "1px solid var(--b0)", background: !n.read ? "rgba(59,130,246,0.03)" : "transparent" }}
                >
                  <div className={cn("mt-0.5 flex-shrink-0 text-[11px]", typeStyle[n.type] ?? "text-[var(--t2)]")}>
                    ●
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-[var(--t0)] leading-snug">{n.title}</div>
                    <div className="text-[11px] text-[var(--t2)] mt-0.5 leading-snug">{n.body}</div>
                    <div className="text-[10px] text-[var(--t3)] mt-1 font-mono">{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block text-center py-2.5 text-[12px] text-[var(--t2)] hover:text-[var(--t0)] transition-colors"
              style={{ borderTop: "1px solid var(--b1)" }}
            >
              View all notifications
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// User menu
function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors"
        style={{ background: open ? "var(--b1)" : "transparent" }}
      >
        <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
          style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
          {MOCK_USER.avatar}
        </div>
        <span className="text-[12px] font-medium text-[var(--t1)] hidden lg:block">{MOCK_USER.name.split(" ")[0]}</span>
        <span className="text-[var(--t2)]">{Icon.chevron}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 w-52 rounded-xl overflow-hidden z-50"
            style={{ background: "var(--bg2)", border: "1px solid var(--b2)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
          >
            <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--b1)" }}>
              <div className="text-[13px] font-semibold">{MOCK_USER.name}</div>
              <div className="text-[11px] text-[var(--t2)] mt-0.5">{MOCK_USER.email}</div>
              <span className="badge badge-blue mt-1.5">{MOCK_USER.plan}</span>
            </div>
            {[
              { label: "Profile", path: "/profile", icon: Icon.profile },
              { label: "Settings", path: "/settings", icon: Icon.settings },
              { label: "Notifications", path: "/notifications", icon: Icon.notifications },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[var(--t1)] hover:text-[var(--t0)] hover:bg-white/[0.03] transition-colors"
              >
                <span className="text-[var(--t2)]">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <div style={{ borderTop: "1px solid var(--b1)" }}>
              <button
                onClick={() => { setOpen(false); navigate("/signin"); }}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[12px] text-[#f87171] hover:bg-white/[0.03] transition-colors"
              >
                <span>{Icon.logout}</span>
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Global search bar
function SearchBar() {
  const [focused, setFocused] = useState(false);
  const [q, setQ] = useState("");

  return (
    <div
      className="flex items-center gap-2 px-3 rounded-lg transition-all"
      style={{
        background: focused ? "var(--bg3)" : "var(--bg2)",
        border: `1px solid ${focused ? "rgba(59,130,246,0.35)" : "var(--b1)"}`,
        width: focused ? 280 : 200,
        transition: "all 0.2s",
        boxShadow: focused ? "0 0 0 3px rgba(59,130,246,0.1)" : "none",
        height: 32,
      }}
    >
      <span className="text-[var(--t2)] flex-shrink-0">{Icon.search}</span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search…"
        className="flex-1 text-[12px] bg-transparent outline-none placeholder:text-[var(--t3)] min-w-0"
      />
      {focused && (
        <span className="text-[10px] font-mono text-[var(--t3)] flex-shrink-0">⌘K</span>
      )}
    </div>
  );
}

// Sidebar
function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname.startsWith(path);
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 56 : 220 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex-shrink-0 flex flex-col overflow-hidden"
      style={{ background: "var(--bg1)", borderRight: "1px solid var(--b0)" }}
    >
      {/* Logo */}
      <div className="flex items-center px-3 h-14 flex-shrink-0" style={{ borderBottom: "1px solid var(--b0)" }}>
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/>
            </svg>
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.15 }}
                className="font-display font-bold text-[14px] text-[var(--t0)] whitespace-nowrap"
              >
                Locus Forge
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 mb-1 text-[10px] font-mono text-[var(--t3)] uppercase tracking-widest"
                >
                  {group.label}
                </motion.div>
              )}
            </AnimatePresence>
            {group.items.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn("sidebar-item mb-0.5", active && "active", collapsed && "justify-center px-0")}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="flex-shrink-0" style={{ color: active ? "var(--accent)" : "currentColor" }}>
                    {item.icon}
                  </span>
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-2 space-y-1" style={{ borderTop: "1px solid var(--b0)" }}>
        {[
          { path: "/notifications", label: "Notifications", icon: Icon.notifications },
          { path: "/profile",       label: "Profile",       icon: Icon.profile },
          { path: "/settings",      label: "Settings",      icon: Icon.settings },
        ].map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn("sidebar-item", active && "active", collapsed && "justify-center px-0")}
              title={collapsed ? item.label : undefined}
            >
              <span className="flex-shrink-0" style={{ color: active ? "var(--accent)" : "currentColor" }}>
                {item.icon}
              </span>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="whitespace-nowrap">
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </div>

      {/* User at bottom */}
      {!collapsed && (
        <div className="p-3" style={{ borderTop: "1px solid var(--b0)" }}>
          <Link to="/profile" className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-white/[0.03] transition-colors">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
              {MOCK_USER.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-medium text-[var(--t0)] truncate">{MOCK_USER.name}</div>
              <div className="text-[10px] text-[var(--t2)] truncate">{MOCK_USER.plan} Plan</div>
            </div>
          </Link>
        </div>
      )}
    </motion.aside>
  );
}

// Topbar
function Topbar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);
  const crumbs = [
    { label: "forge", path: "/" },
    ...parts.map((p, i) => ({
      label: p.charAt(0).toUpperCase() + p.slice(1),
      path: "/" + parts.slice(0, i + 1).join("/"),
    })),
  ];

  return (
    <div className="flex items-center justify-between px-4 h-14 flex-shrink-0"
      style={{ background: "var(--bg1)", borderBottom: "1px solid var(--b0)" }}>
      <div className="flex items-center gap-3">
        <button
          onClick={onToggle}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors text-[var(--t2)] hover:text-[var(--t0)] hover:bg-white/[0.04]"
        >
          {Icon.menu}
        </button>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--t3)]">
          {crumbs.map((c, i) => (
            <span key={c.path} className="flex items-center gap-1.5">
              {i > 0 && <span className="text-[var(--t3)]">/</span>}
              <Link to={c.path}
                className={cn("hover:text-[var(--t1)] transition-colors capitalize",
                  i === crumbs.length - 1 ? "text-[var(--t0)]" : "text-[var(--t2)]")}>
                {c.label}
              </Link>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <SearchBar />
        <NotificationBell />
        <UserMenu />
      </div>
    </div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -4 },
};

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg0)" }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
        <main className="flex-1 min-h-0 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
