import type { AccountStatus } from "./customer";

/**
 * Staff permission catalog mirrored from the API
 * (`fundi-api/src/staff/permission-catalog.ts`).
 *
 * Permission grants are explicit database rows. A role is only a label used to
 * suggest a default set; the SUPER_ADMIN decides the actual grants per person.
 */
export const PERMISSION_KEYS = [
  "users.view",
  "users.manage",
  "technicians.view",
  "technicians.manage",
  "technicians.approve",
  "documents.view",
  "documents.review",
  "companies.view",
  "companies.manage",
  "companies.approve",
  "jobs.view",
  "jobs.manage",
  "payments.view",
  "payments.manage",
  "payments.approve",
  "payments.configure",
  "disputes.view",
  "disputes.manage",
  "catalog.view",
  "catalog.manage",
  "conversations.view",
  "chat.view",
  "chat.send",
  "chat.moderate",
  "ratings.view",
  "ratings.manage",
  "ads.view",
  "ads.manage",
  "broadcasts.view",
  "broadcasts.send",
  "dashboard.view",
  "audit.view",
  "staff.view",
  "staff.manage",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export const STAFF_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "ACCOUNTANT",
  "SUPPORT",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  ACCOUNTANT: "Accountant",
  SUPPORT: "Support",
};

/**
 * Starting point when a staff member is created (or when a SUPER_ADMIN
 * explicitly restores a role's defaults). These are written as normal
 * permission rows through the API — the role itself grants nothing.
 *
 * SUPER_ADMIN has implicit full access and must never receive assignment rows.
 */
export const ROLE_DEFAULT_PERMISSIONS: Record<StaffRole, PermissionKey[]> = {
  SUPER_ADMIN: [...PERMISSION_KEYS],
  ADMIN: PERMISSION_KEYS.filter((key) => key !== "staff.manage"),
  ACCOUNTANT: [
    "dashboard.view",
    "jobs.view",
    "payments.view",
    "payments.manage",
    "payments.approve",
    "payments.configure",
  ],
  SUPPORT: [
    "dashboard.view",
    "users.view",
    "technicians.view",
    "technicians.approve",
    "documents.view",
    "documents.review",
    "companies.view",
    "companies.approve",
    "jobs.view",
    "jobs.manage",
    "disputes.view",
    "disputes.manage",
    "conversations.view",
    "chat.view",
    "chat.send",
    "ratings.view",
    "broadcasts.view",
    "catalog.view",
    "ads.view",
  ],
};

export const PERMISSION_MODULE_LABELS: Record<string, string> = {
  users: "Accounts",
  technicians: "Technicians",
  documents: "Documents",
  companies: "Companies",
  jobs: "Jobs",
  payments: "Payments",
  disputes: "Disputes",
  catalog: "Catalog",
  conversations: "Negotiations",
  chat: "Chat",
  ratings: "Ratings",
  ads: "Ads",
  broadcasts: "Broadcasts",
  dashboard: "Dashboard",
  audit: "Audit",
  staff: "Staff",
};

export const PERMISSION_MODULE_ORDER = Object.keys(PERMISSION_MODULE_LABELS);

export interface PermissionDefinition {
  id: string;
  key: PermissionKey;
  module: string;
  name: string;
  description: string;
  sortOrder: number;
  /** `staff.manage` is reserved for SUPER_ADMIN. */
  reserved: boolean;
  /** Present on access responses: configured assignment. */
  enabled?: boolean;
  /** Present on access responses: cannot be toggled. */
  locked?: boolean;
}

export interface PermissionModule {
  module: string;
  permissions: PermissionDefinition[];
}

export interface StaffSummary {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string;
  role: StaffRole;
  status: AccountStatus;
  superAdmin: boolean;
  /** Explicit grants only. SUPER_ADMIN needs no assignment rows. */
  assignedPermissions: PermissionKey[];
  /** Current live access. Empty for inactive or suspended accounts. */
  effectivePermissions: PermissionKey[];
}

export interface StaffAccess extends StaffSummary {
  modules: PermissionModule[];
}

export interface StaffPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StaffPage {
  data: StaffSummary[];
  pagination: StaffPagination;
}

export interface StaffQuery {
  page?: number;
  limit?: number;
  role?: StaffRole;
  search?: string;
}

export interface PermissionToggle {
  key: PermissionKey;
  enabled: boolean;
}

export type StaffStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export const BACKEND_STAFF_STATUS: Record<AccountStatus, StaffStatus> = {
  active: "ACTIVE",
  inactive: "INACTIVE",
  suspended: "SUSPENDED",
};

export function isStaffRole(value: unknown): value is StaffRole {
  return STAFF_ROLES.includes(value as StaffRole);
}

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value);
}

export function roleDefaultsFor(role: StaffRole): PermissionKey[] {
  // The reserved capability is never assignable, even by a role preset.
  return ROLE_DEFAULT_PERMISSIONS[role].filter((key) => key !== "staff.manage");
}

/** All assignable keys, in catalog order. `staff.manage` stays SUPER_ADMIN-only. */
export const ASSIGNABLE_PERMISSION_KEYS = PERMISSION_KEYS.filter(
  (key) => key !== "staff.manage",
);

export function permissionLabel(permission: PermissionDefinition): string {
  const action = permission.key.split(".")[1] ?? permission.key;
  return action.charAt(0).toUpperCase() + action.slice(1);
}

export function moduleLabel(module: string): string {
  return (
    PERMISSION_MODULE_LABELS[module] ??
    module.charAt(0).toUpperCase() + module.slice(1)
  );
}
