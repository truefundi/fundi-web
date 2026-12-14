export const STAFF_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "ACCOUNTANT",
  "SUPPORT",
] as const;
export const USER_ROLES = [
  "CUSTOMER",
  "TECHNICIAN",
  "SUPER_ADMIN",
  "ADMIN",
  "ACCOUNTANT",
  "SUPPORT",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];
export type UserRole = (typeof USER_ROLES)[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  ACCOUNTANT: "Accountant",
  SUPPORT: "Support",
  CUSTOMER: "Customer",
  TECHNICIAN: "Technician",
};
