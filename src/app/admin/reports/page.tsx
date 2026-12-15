import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ReportsView } from "./ReportsView";

export default function AdminReportsPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="payments.view">
        <ReportsView />
      </RoleGuard>
    </Suspense>
  );
}
