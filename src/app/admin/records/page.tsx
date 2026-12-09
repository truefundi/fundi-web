import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RecordsView } from "./RecordsView";

export const metadata: Metadata = { title: "Service Records" };

export default function RecordsPage() {
  return (
    <RoleGuard requiredPermission="jobs.view">
      <RecordsView />
    </RoleGuard>
  );
}
