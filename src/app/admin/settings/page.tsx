import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { SettingsView } from "./SettingsView";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <RoleGuard requiredPermission="payments.configure">
      <SettingsView />
    </RoleGuard>
  );
}
