"use client";

import { useAuth } from "@/context/AuthContext";
import { AccountantDashboard } from "@/components/dashboard/AccountantDashboard";
import { DashboardWorkspace } from "@/components/dashboard/DashboardWorkspace";

export function DashboardContent() {
  const { user, isLoading, isPermissionsLoading } = useAuth();
  const rec = user as unknown as Record<string, unknown> | null;
  const role = String(rec?.role ?? rec?.staffRole ?? "").toUpperCase();

  if (isLoading || isPermissionsLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
        Loading dashboard...
      </div>
    );
  }

  if (role === "ACCOUNTANT") {
    return <AccountantDashboard />;
  }

  return <DashboardWorkspace />;
}
