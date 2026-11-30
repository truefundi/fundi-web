import { api, unwrap } from "../client";
import type { AccountStatus } from "@/types/customer";
import {
  isPermissionKey,
  type PermissionKey,
  type PermissionModule,
  type PermissionToggle,
  type StaffAccess,
  type StaffPage,
  type StaffQuery,
  type StaffRole,
  type StaffSummary,
} from "@/types/staff";

type RawStaffSummary = {
  id: string;
  fullName: string;
  email: string | null;
  phoneNumber: string;
  role: string;
  status: string;
  superAdmin: boolean;
  assignedPermissions?: string[];
  effectivePermissions?: string[];
};

type RawStaffAccess = RawStaffSummary & {
  modules?: PermissionModule[];
};

const STATUS_MAP: Record<string, AccountStatus> = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
};

function permissionKeys(values: string[] | undefined): PermissionKey[] {
  return (values ?? []).filter(isPermissionKey);
}

function mapStaff(raw: RawStaffSummary): StaffSummary {
  return {
    id: raw.id,
    fullName: raw.fullName,
    email: raw.email ?? null,
    phoneNumber: raw.phoneNumber,
    role: raw.role as StaffRole,
    status: STATUS_MAP[raw.status] ?? "inactive",
    superAdmin: Boolean(raw.superAdmin),
    assignedPermissions: permissionKeys(raw.assignedPermissions),
    effectivePermissions: permissionKeys(raw.effectivePermissions),
  };
}

function mapAccess(raw: RawStaffAccess): StaffAccess {
  return {
    ...mapStaff(raw),
    modules: (raw.modules ?? []).map((group) => ({
      ...group,
      permissions: group.permissions.map((permission) => ({
        ...permission,
        key: permission.key as PermissionKey,
      })),
    })),
  };
}

export const staffApi = {
  async list(
    query: StaffQuery = {},
    signal?: AbortSignal,
  ): Promise<StaffPage> {
    const response = await unwrap(
      api.get<{
        data: RawStaffSummary[];
        pagination: StaffPage["pagination"];
      }>("/admin/staff", {
        query: {
          page: query.page,
          limit: query.limit,
          role: query.role,
          search: query.search?.trim() || undefined,
        },
        signal,
      }),
    );

    return {
      data: response.data.map(mapStaff),
      pagination: response.pagination,
    };
  },

  async catalog(signal?: AbortSignal): Promise<PermissionModule[]> {
    return unwrap(
      api.get<PermissionModule[]>("/admin/permissions", { signal }),
    );
  },

  async access(staffId: string, signal?: AbortSignal): Promise<StaffAccess> {
    return mapAccess(
      await unwrap(
        api.get<RawStaffAccess>(`/admin/staff/${staffId}/access`, { signal }),
      ),
    );
  },

  async myAccess(signal?: AbortSignal): Promise<StaffAccess> {
    return mapAccess(
      await unwrap(
        api.get<RawStaffAccess>("/admin/staff/me/access", { signal }),
      ),
    );
  },

  async updatePermissions(
    staffId: string,
    permissions: PermissionToggle[],
  ): Promise<StaffAccess> {
    return mapAccess(
      await unwrap(
        api.patch<RawStaffAccess>(`/admin/staff/${staffId}/permissions`, {
          permissions,
        }),
      ),
    );
  },

  async updateRole(staffId: string, role: StaffRole): Promise<StaffAccess> {
    return mapAccess(
      await unwrap(
        api.patch<RawStaffAccess>(`/admin/staff/${staffId}/role`, { role }),
      ),
    );
  },
};
