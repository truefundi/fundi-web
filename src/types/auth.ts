export type StaffAuthRole = "SUPER_ADMIN" | "ADMIN" | "ACCOUNTANT" | "SUPPORT";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: StaffAuthRole | string;
  staffRole?: StaffAuthRole;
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
