import { Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";

// Public
import Landing      from "@/pages/Landing";
import SignIn       from "@/pages/auth/SignIn";
import SignUp       from "@/pages/auth/SignUp";
import NotFound     from "@/pages/NotFound";

// App pages
import Dashboard    from "@/pages/app/Dashboard";
import ConsolePage  from "@/pages/app/Console";
import Agents       from "@/pages/Agents";
import AgentDetail  from "@/pages/AgentDetail";
import Projects     from "@/pages/app/Projects";
import Deployments  from "@/pages/Deployments";
import Activity     from "@/pages/Activity";
import Architecture from "@/pages/app/Architecture";
import Payments     from "@/pages/app/Payments";
import Transactions from "@/pages/Transactions";
import Reports      from "@/pages/Reports";
import Settings     from "@/pages/Settings";
import Notifications from "@/pages/app/Notifications";
import Profile      from "@/pages/app/Profile";

export function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/"       element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />

      {/* App routes — wrapped in shell */}
      <Route element={<AppShell />}>
        <Route path="/dashboard"    element={<Dashboard />} />
        <Route path="/console"      element={<ConsolePage />} />
        <Route path="/agents"       element={<Agents />} />
        <Route path="/agents/:key"  element={<AgentDetail />} />
        <Route path="/projects"     element={<Projects />} />
        <Route path="/deployments"  element={<Deployments />} />
        <Route path="/activity"     element={<Activity />} />
        <Route path="/architecture" element={<Architecture />} />
        <Route path="/payments"     element={<Payments />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/reports"      element={<Reports />} />
        <Route path="/settings"     element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile"      element={<Profile />} />
        <Route path="/wallets"      element={<Payments />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
