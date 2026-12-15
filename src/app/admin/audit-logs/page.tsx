import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AuditLogsView } from "./AuditLogsView";

export default function AuditLogsPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="audit.view">
        <AuditLogsView />
      </RoleGuard>
    </Suspense>
  );
}
