import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { TechnicianServiceReviews } from "./TechnicianServiceReviews";

export const metadata: Metadata = { title: "Technician service reviews" };

export default function TechnicianServicesPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="technicians.approve">
        <TechnicianServiceReviews />
      </RoleGuard>
    </Suspense>
  );
}
