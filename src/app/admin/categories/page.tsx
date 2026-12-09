import type { Metadata } from "next";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { CategoriesView } from "./CategoriesView";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <RoleGuard requiredPermission="catalog.view">
      <CategoriesView />
    </RoleGuard>
  );
}
