import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AdsView } from "./AdsView";

export const metadata: Metadata = { title: "Landing Ads" };

export default function AdsPage() {
  return (
    <RoleGuard requiredPermission="ads.view">
      <AdsView />
    </RoleGuard>
  );
}
