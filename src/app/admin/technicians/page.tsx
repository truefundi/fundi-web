import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { TechniciansView } from "./TechniciansView";

export const metadata: Metadata = { title: "Technicians" };

export default function TechniciansPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="technicians.view">
        <TechniciansView />
      </RoleGuard>
    </Suspense>
  );
}
