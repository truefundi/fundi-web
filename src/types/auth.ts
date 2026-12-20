import type { UserRole } from "./user";

export type StaffAuthRole = "SUPER_ADMIN" | "ADMIN" | "ACCOUNTANT" | "SUPPORT";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phoneNumber?: string;
  /** Present when the account is a staff member. */
  staffRole?: StaffAuthRole | UserRole;
}

export interface LoginResponse {
  enrollmentRequired: boolean;
  otpauthUri?: string;
  secret?: string;
  expiresInSeconds: number;
  message: string;
}

export interface VerifyResponse {
  user: AdminUser;
  expiresInSeconds: number;
}
