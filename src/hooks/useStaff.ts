"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { api, staffApi } from "@/lib/api";
import { unwrap } from "@/lib/api/client";
import { dashboardKeys } from "@/hooks/useDashboard";
import { userKeys } from "@/hooks/useUsers";
import type { AccountStatus } from "@/types/customer";
import type { UserRole } from "@/types/user";
import {
  ASSIGNABLE_PERMISSION_KEYS,
  BACKEND_STAFF_STATUS,
  roleDefaultsFor,
  type PermissionKey,
  type PermissionToggle,
  type StaffAccess,
  type StaffPage,
  type StaffQuery,
  type StaffRole,
  type StaffSummary,
} from "@/types/staff";

export const staffKeys = {
  all: ["staff"] as const,
  list: (query: StaffQuery) => ["staff", "list", query] as const,
  lists: ["staff", "list"] as const,
  catalog: ["staff", "permissions"] as const,
  access: (staffId: string) => ["staff", "access", staffId] as const,
  me: ["staff", "me-access"] as const,
};

function permissionToggles(enabledKeys: PermissionKey[]): PermissionToggle[] {
  const enabled = new Set(enabledKeys);
  return ASSIGNABLE_PERMISSION_KEYS.map((key) => ({
    key,
    enabled: enabled.has(key),
  }));
}

function applyAccessToPage(page: StaffPage, access: StaffAccess): StaffPage {
  return {
    ...page,
    data: page.data.map((item) =>
      item.id === access.id
        ? {
            ...item,
            role: access.role,
            status: access.status,
            superAdmin: access.superAdmin,
            assignedPermissions: access.assignedPermissions,
            effectivePermissions: access.effectivePermissions,
          }
        : item,
    ),
  };
}

function patchPermissionInCaches(
  queryClient: QueryClient,
  staffId: string,
  permission: PermissionKey,
  enabled: boolean,
) {
  queryClient.setQueriesData<StaffPage>({ queryKey: staffKeys.lists }, (page) => {
    if (!page) return page;
    return {
      ...page,
      data: page.data.map((staff) => {
        if (staff.id !== staffId) return staff;
        const assigned = new Set(staff.assignedPermissions);
        if (enabled) assigned.add(permission);
        else assigned.delete(permission);
        const assignedPermissions = Array.from(assigned);
        return {
          ...staff,
          assignedPermissions,
          effectivePermissions:
            staff.superAdmin || staff.status !== "active"
              ? staff.effectivePermissions
              : assignedPermissions,
        };
      }),
    };
  });
}

export function useStaffList(query: StaffQuery, enabled = true) {
  return useQuery({
    queryKey: staffKeys.list(query),
    queryFn: ({ signal }) => staffApi.list(query, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function usePermissionCatalog() {
  return useQuery({
    queryKey: staffKeys.catalog,
    queryFn: ({ signal }) => staffApi.catalog(signal),
    staleTime: 5 * 60_000,
  });
}

export function useStaffAccess(staffId: string | null, enabled = true) {
  return useQuery({
    queryKey: staffKeys.access(staffId ?? ""),
    queryFn: ({ signal }) => staffApi.access(staffId!, signal),
    enabled: Boolean(staffId) && enabled,
  });
}

export function useMyStaffAccess(enabled = true) {
  return useQuery({
    queryKey: staffKeys.me,
    queryFn: ({ signal }) => staffApi.myAccess(signal),
    enabled,
    // Grants can change while the dashboard is open (another SUPER_ADMIN may
    // revoke access), so never reuse a stale snapshot for authorization checks.
    staleTime: 0,
    retry: false,
  });
}

export function useUpdateStaffPermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      permission,
      enabled,
    }: {
      staffId: string;
      permission: PermissionKey;
      enabled: boolean;
    }) =>
      staffApi.updatePermissions(staffId, [
        { key: permission, enabled },
      ] satisfies PermissionToggle[]),
    onMutate: async ({ staffId, permission, enabled }) => {
      await queryClient.cancelQueries({ queryKey: staffKeys.lists });
      const previous = queryClient.getQueriesData<StaffPage>({
        queryKey: staffKeys.lists,
      });
      patchPermissionInCaches(queryClient, staffId, permission, enabled);
      return { previous };
    },
    onError: (_error, _variables, context) => {
      for (const [key, page] of context?.previous ?? []) {
        queryClient.setQueryData(key, page);
      }
    },
    onSuccess: (access) => {
      queryClient.setQueryData(staffKeys.access(access.id), access);
      queryClient.setQueriesData<StaffPage>(
        { queryKey: staffKeys.lists },
        (page) => (page ? applyAccessToPage(page, access) : page),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.lists });
      queryClient.invalidateQueries({ queryKey: staffKeys.me });
    },
  });
}

/**
 * Persist a full permission set in one request. The dialog edits a local draft
 * and saves once, so the UI never fires a request per toggle.
 */
export function useSaveStaffPermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      permissions,
    }: {
      staffId: string;
      permissions: PermissionKey[];
    }) => {
      const enabled = new Set(permissions);
      return staffApi.updatePermissions(
        staffId,
        ASSIGNABLE_PERMISSION_KEYS.map((key) => ({
          key,
          enabled: enabled.has(key),
        })) satisfies PermissionToggle[],
      );
    },
    onSuccess: (access) => {
      queryClient.setQueryData(staffKeys.access(access.id), access);
      queryClient.setQueriesData<StaffPage>(
        { queryKey: staffKeys.lists },
        (page) => (page ? applyAccessToPage(page, access) : page),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.lists });
      queryClient.invalidateQueries({ queryKey: staffKeys.me });
    },
  });
}

export function useApplyStaffRoleDefaults() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ staffId, role }: { staffId: string; role: StaffRole }) =>
      staffApi.updatePermissions(staffId, permissionToggles(roleDefaultsFor(role))),
    onSuccess: (access) => {
      queryClient.setQueryData(staffKeys.access(access.id), access);
      queryClient.setQueriesData<StaffPage>(
        { queryKey: staffKeys.lists },
        (page) => (page ? applyAccessToPage(page, access) : page),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.lists });
      queryClient.invalidateQueries({ queryKey: staffKeys.me });
    },
  });
}

export function useClearStaffPermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ staffId }: { staffId: string }) =>
      staffApi.updatePermissions(staffId, permissionToggles([])),
    onSuccess: (access) => {
      queryClient.setQueryData(staffKeys.access(access.id), access);
      queryClient.setQueriesData<StaffPage>(
        { queryKey: staffKeys.lists },
        (page) => (page ? applyAccessToPage(page, access) : page),
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.lists });
      queryClient.invalidateQueries({ queryKey: staffKeys.me });
    },
  });
}

type RawCreatedUser = {
  id?: string;
  fullName?: string;
  email?: string | null;
  phoneNumber?: string;
  role?: string;
  status?: string;
};

export type CreateStaffInput = {
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  password: string;
};

export type StaffMutationResult = {
  staffId: string;
  defaultsApplied: boolean;
};

export function useCreateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateStaffInput): Promise<StaffMutationResult> => {
      const created = await unwrap(
        api.post<RawCreatedUser>("/users", {
          fullName: input.name.trim(),
          phoneNumber: input.phone.trim(),
          email: input.email.trim(),
          role: input.role,
          password: input.password,
        }),
      );

      if (!created?.id) {
        throw new Error("The API did not return the new staff account.");
      }

      let defaultsApplied = true;
      if (input.role !== "SUPER_ADMIN") {
        try {
          await staffApi.updatePermissions(
            created.id,
            permissionToggles(roleDefaultsFor(input.role)),
          );
        } catch {
          // The account exists; the table exposes "Apply role defaults" so an
          // operator can retry without creating a duplicate account.
          defaultsApplied = false;
        }
      }

      return { staffId: created.id, defaultsApplied };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["technicians"] });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.peopleGrowth });
    },
  });
}

export type UpdateStaffInput = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  previousRole: StaffRole;
};

export function useUpdateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: UpdateStaffInput,
    ): Promise<StaffMutationResult> => {
      await unwrap(
        api.patch(`/users/${input.id}`, {
          fullName: input.name.trim(),
          phoneNumber: input.phone.trim(),
          email: input.email.trim(),
          role: input.role,
        }),
      );

      let defaultsApplied = true;
      if (input.role !== input.previousRole && input.role !== "SUPER_ADMIN") {
        try {
          await staffApi.updatePermissions(
            input.id,
            permissionToggles(roleDefaultsFor(input.role)),
          );
        } catch {
          defaultsApplied = false;
        }
      }

      return { staffId: input.id, defaultsApplied };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (staffId: string) =>
      unwrap(api.delete(`/users/${staffId}`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateStaffStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      staffId,
      status,
    }: {
      staffId: string;
      status: AccountStatus;
    }) =>
      unwrap(
        api.patch(`/users/${staffId}/status`, {
          status: BACKEND_STAFF_STATUS[status],
        }),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.all });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

/** Adapter for components that still speak the shared account shape. */
export function staffToAccount(staff: StaffSummary) {
  return {
    id: staff.id,
    name: staff.fullName,
    email: staff.email ?? "",
    phone: staff.phoneNumber,
    role: staff.role as UserRole,
    status: staff.status,
  };
}
