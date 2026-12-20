"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useDashboardPrefetch } from "@/hooks/useDashboard";

export function DashboardPrefetch() {
  const pathname = usePathname();
  const { user, isPermissionsLoading, hasPermission } = useAuth();
  const canPrefetch =
    Boolean(user) &&
    !isPermissionsLoading &&
    hasPermission("dashboard.view");

  useDashboardPrefetch(pathname === "/admin" && canPrefetch);
  return null;
}
