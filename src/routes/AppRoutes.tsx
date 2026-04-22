import { Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Public
import Landing      from "@/pages/Landing";
import SignIn       from "@/pages/auth/SignIn";
import SignUp       from "@/pages/auth/SignUp";
import NotFound     from "@/pages/NotFound";

// App pages
import Dashboard    from "@/pages/app/Dashboard";
import ConsolePage  from "@/pages/app/Console";
import SandboxEngine from "@/pages/app/SandboxEngine";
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

      {/* App routes — wrapped in shell and protected */}
      <Route element={<AppShell />}>
        <Route path="/dashboard"    element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/console"      element={<ProtectedRoute><ConsolePage /></ProtectedRoute>} />
        <Route path="/sandbox-engine" element={<ProtectedRoute><SandboxEngine /></ProtectedRoute>} />
        <Route path="/agents"       element={<ProtectedRoute><Agents /></ProtectedRoute>} />
        <Route path="/agents/:key"  element={<ProtectedRoute><AgentDetail /></ProtectedRoute>} />
        <Route path="/projects"     element={<ProtectedRoute><Projects /></ProtectedRoute>} />
        <Route path="/deployments"  element={<ProtectedRoute><Deployments /></ProtectedRoute>} />
        <Route path="/activity"     element={<ProtectedRoute><Activity /></ProtectedRoute>} />
        <Route path="/architecture" element={<ProtectedRoute><Architecture /></ProtectedRoute>} />
        <Route path="/payments"     element={<ProtectedRoute><Payments /></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
        <Route path="/reports"      element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/settings"     element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/profile"      element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/wallets"      element={<ProtectedRoute><Payments /></ProtectedRoute>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
