import type { UserRole } from "./user";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** Present when the account is a staff member. */
  staffRole?: UserRole;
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
