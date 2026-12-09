import { RoleGuard } from "@/components/auth/RoleGuard";
import { CompaniesView } from "./CompaniesView";

export default function AdminCompaniesPage() {
  return (
    <RoleGuard requiredPermission="companies.view">
      <CompaniesView />
    </RoleGuard>
  );
}
