"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { PermissionKey } from "@/types/staff";

export function RoleGuard({
  requiredPermission,
  children,
}: {
  requiredPermission: PermissionKey;
  children: React.ReactNode;
}) {
  const { user, isLoading, isPermissionsLoading, hasPermission } = useAuth();
  const router = useRouter();

  const isAllowed = hasPermission(requiredPermission);
  const isChecking = isLoading || (Boolean(user) && isPermissionsLoading);

  useEffect(() => {
    if (!isChecking && user && !isAllowed) {
      router.replace("/admin");
    }
  }, [isAllowed, isChecking, user, router]);

  if (isChecking || !user || !isAllowed) {
    return null;
  }

  return <>{children}</>;
}
