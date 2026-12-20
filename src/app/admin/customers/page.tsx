import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { CustomersView } from "./CustomersView";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="users.view">
        <CustomersView />
      </RoleGuard>
    </Suspense>
  );
}
