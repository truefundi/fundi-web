import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StaffView } from "./StaffView";

export default function StaffPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="staff.view">
        <StaffView />
      </RoleGuard>
    </Suspense>
  );
}