import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { UsersView } from "./UsersView";

export default function UsersPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="users.view">
        <UsersView />
      </RoleGuard>
    </Suspense>
  );
}
