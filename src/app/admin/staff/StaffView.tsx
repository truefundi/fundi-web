"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Ban,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Headset,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { AccountStatusBadge } from "@/components/accounts/AccountStatus";
import { StaffPermissionsDialog } from "@/components/staff/StaffPermissionsDialog";
import { UserFormDialog } from "@/components/users/UserFormDialog";
import {
  Avatar,
  Button,
  Card,  EmptyState,
  ErrorState,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  StatCard,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
  useToast,
} from "@/components/ui";
import { DEFAULT_PAGE_SIZE } from "@/config/pagination";
import { useAuth } from "@/context/AuthContext";
import {
  useDeleteStaff,
  useStaffList,
  useUpdateStaffStatus,
} from "@/hooks/useStaff";
import { useDebouncedValue, useUrlFilters } from "@/hooks/useUrlFilters";
import { isProtectedSuperAdmin } from "@/hooks/useUsers";
import { cn, formatPhone } from "@/lib/utils";
import type { AccountStatus } from "@/types/customer";
import {
  ASSIGNABLE_PERMISSION_KEYS,  STAFF_ROLE_LABELS,
  isStaffRole,
  type StaffRole,
  type StaffSummary,
} from "@/types/staff";

const FILTER_KEYS = ["search", "role"] as const;

function StaffRowActionsDropdown({
  staff,
  canManage,
  disabled,
  onEdit,
  onToggleStatus,
  onDelete,
}: {
  staff: StaffSummary;
  canManage: boolean;
  disabled: boolean;
  onEdit: () => void;
  onToggleStatus: (nextStatus: AccountStatus) => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 208;
    const menuHeight = 280;
    const padding = 12;

    const left = Math.min(
      Math.max(padding, rect.right - menuWidth),
      window.innerWidth - menuWidth - padding,
    );

    const spaceBelow = window.innerHeight - rect.bottom - padding;
    const top =
      spaceBelow < menuHeight && rect.top > menuHeight + padding
        ? Math.max(padding, rect.top - menuHeight - 6)
        : Math.min(rect.bottom + 6, window.innerHeight - menuHeight - padding);

    setMenuPos({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open]);

  const protectedStaff = isProtectedSuperAdmin(staff);
  const isActive = staff.status === "active";
  const nextStatus: AccountStatus = isActive ? "suspended" : "active";
  const accountActionsDisabled = !canManage || protectedStaff;

  const itemClass =
    "flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          if (!open) updatePosition();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>Manage</span>
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
          className="fixed z-50 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-xl ring-1 ring-black/5"
        >
          <button
            type="button"
            role="menuitem"
            disabled={!canManage}
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className={itemClass}
          >
            <Pencil className="h-4 w-4 text-slate-500" />
            Edit details
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            disabled={accountActionsDisabled}
            onClick={() => {
              if (accountActionsDisabled) return;
              setOpen(false);
              onToggleStatus(nextStatus);
            }}
            className={itemClass}
          >
            {isActive ? (
              <>
                <Ban className="h-4 w-4 text-amber-600" />
                Suspend
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Activate
              </>
            )}
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            disabled={accountActionsDisabled}
            onClick={() => {
              if (accountActionsDisabled) return;
              setOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export function StaffView() {
  const toast = useToast();
  const { isSuperAdmin } = useAuth();
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useState(values.search ?? "");
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffSummary | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffSummary | null>(null);
  const [accessStaff, setAccessStaff] = useState<StaffSummary | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    if (debouncedSearch !== (values.search ?? "")) {
      setParams({ search: debouncedSearch });
    }
  }, [debouncedSearch, values.search, setParams]);

  const role: StaffRole | undefined = isStaffRole(values.role)
    ? values.role
    : undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useStaffList({
    page,
    limit: DEFAULT_PAGE_SIZE,
    role,
    search: values.search,
  });

  const updateStatus = useUpdateStaffStatus();
  const deleteStaff = useDeleteStaff();

  const canManage = isSuperAdmin;

  const staffItems = useMemo(() => data?.data ?? [], [data]);
  const totalStaff = data?.pagination.total ?? 0;
  const hasFilters = Boolean(values.search || role);

  const roleCounts = useMemo(() => {
    const counts: Record<StaffRole, number> = {
      SUPER_ADMIN: 0,
      ADMIN: 0,
      ACCOUNTANT: 0,
      SUPPORT: 0,
    };
    for (const member of staffItems) counts[member.role] += 1;
    return counts;
  }, [staffItems]);

  const handleToggleStatus = async (
    staff: StaffSummary,
    nextStatus: AccountStatus,
  ) => {
    try {
      await updateStatus.mutateAsync({ staffId: staff.id, status: nextStatus });
      toast(
        `${staff.fullName} ${nextStatus === "suspended" ? "suspended" : "activated"}`,
        "success",
      );
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Could not update staff status",
        "error",
      );
    }
  };

  const confirmDeleteStaff = async () => {
    if (!deletingStaff) return;
    if (isProtectedSuperAdmin(deletingStaff)) {
      toast("The primary Super Admin account cannot be deleted.", "error");
      setDeletingStaff(null);
      return;
    }
    try {
      await deleteStaff.mutateAsync(deletingStaff.id);
      toast(`${deletingStaff.fullName} removed from staff`, "success");
      setDeletingStaff(null);
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Could not delete staff member",
        "error",
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Staff Management"
        description="Control which staff members can access each part of the dashboard. Roles supply suggestions; only a Super Admin can grant access."
        actions={
          canManage ? (
            <Button onClick={() => setIsAddStaffOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add staff member
            </Button>
          ) : undefined
        }
      />

      {!canManage && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You can view staff access, but only a Super Admin can change roles,
          status, or permissions.
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total staff"
          value={totalStaff}
          hint="All staff accounts"
          icon={ShieldCheck}
          loading={isLoading}
        />
        <StatCard
          label="Super Admins"
          value={roleCounts.SUPER_ADMIN}
          hint="On this page"
          icon={UserCheck}
          loading={isLoading}
        />
        <StatCard
          label="Admins"
          value={roleCounts.ADMIN}
          hint="On this page"
          icon={Users}
          loading={isLoading}
        />
        <StatCard
          label="Accountants"
          value={roleCounts.ACCOUNTANT}
          hint="On this page"
          icon={Calculator}
          loading={isLoading}
        />
        <StatCard
          label="Support"
          value={roleCounts.SUPPORT}
          hint="On this page"
          icon={Headset}
          loading={isLoading}
        />
      </div>

      <div className="mb-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, phone or email"
            className="lg:w-96"
          />
        </div>
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          The <code className="rounded bg-slate-100 px-1">staff.manage</code>{" "}
          permission is reserved for Super Admins and cannot be delegated.
        </p>
      </div>

      <Card
        className={cn(
          "overflow-hidden",
          isFetching && !isLoading && "opacity-70 transition-opacity",
        )}
      >
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && staffItems.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No staff members found"
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "No staff members added yet."
            }
          />
        ) : (
          <>
            <Table stickyFirstColumn minWidth={980}>
              <thead>
                <tr>
                  <Th className="min-w-[220px]">Staff member</Th>
                  <Th className="min-w-[200px]">Contact</Th>
                  <Th className="w-32">Role</Th>
                  <Th className="w-44">Permissions</Th>
                  <Th className="w-28">Status</Th>
                  <Th className="w-32 text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading || !data ? (
                  <TableSkeleton columns={6} />
                ) : (
                  staffItems.map((member) => {
                    return (
                      <Tr key={member.id}>
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={member.fullName} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {member.fullName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {STAFF_ROLE_LABELS[member.role]}
                              </p>
                            </div>
                          </div>
                        </Td>
                        <Td>
                          <p className="whitespace-nowrap text-slate-900">
                            {formatPhone(member.phoneNumber) ||
                              member.phoneNumber ||
                              "No phone"}
                          </p>
                          <p className="whitespace-nowrap text-xs text-slate-500">
                            {member.email ?? "No email"}
                          </p>
                        </Td>
                        <Td className="whitespace-nowrap font-medium text-slate-600">
                          {STAFF_ROLE_LABELS[member.role]}
                        </Td>
                        <Td>
                          <button
                            type="button"
                            onClick={() => setAccessStaff(member)}
                            aria-label={`${canManage ? "Manage" : "View"} permissions for ${member.fullName}`}
                            className="group inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                          >
                            <ShieldCheck
                              className={cn(
                                "h-4 w-4",
                                member.superAdmin
                                  ? "text-emerald-600"
                                  : "text-brand-600",
                              )}
                              aria-hidden
                            />
                            {member.superAdmin ? (
                              <span>Full access</span>
                            ) : (
                              <span className="tabular-nums">
                                {member.assignedPermissions.length}
                                <span className="font-normal text-slate-400">
                                  {" "}
                                  / {ASSIGNABLE_PERMISSION_KEYS.length}
                                </span>
                              </span>
                            )}
                            <ChevronRight
                              className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5"
                              aria-hidden
                            />
                          </button>
                        </Td>
                        <Td>
                          <AccountStatusBadge status={member.status} />
                        </Td>

                        <Td className="text-right">
                          <StaffRowActionsDropdown
                            staff={member}
                            canManage={canManage}
                            disabled={
                              updateStatus.isPending || deleteStaff.isPending
                            }
                            onEdit={() => setEditingStaff(member)}
                            onToggleStatus={(nextStatus) =>
                              handleToggleStatus(member, nextStatus)
                            }
                            onDelete={() => setDeletingStaff(member)}
                          />
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </tbody>
            </Table>

            {data && (
              <Pagination
                page={data.pagination.page}
                pageSize={data.pagination.limit}
                total={data.pagination.total}
                onPageChange={(nextPage) => setParams({ page: nextPage })}
                disabled={isFetching}
              />
            )}
          </>
        )}
      </Card>

      <UserFormDialog
        open={isAddStaffOpen}
        onClose={() => setIsAddStaffOpen(false)}
      />

      <UserFormDialog
        open={Boolean(editingStaff)}
        staff={editingStaff}
        onClose={() => setEditingStaff(null)}
      />

      <StaffPermissionsDialog
        staff={accessStaff}
        canManage={canManage}
        onClose={() => setAccessStaff(null)}
      />

      <Modal
        open={Boolean(deletingStaff)}
        onClose={() => setDeletingStaff(null)}
        title="Delete staff member"
        description="Are you sure you want to remove this staff member? This action cannot be undone."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={deleteStaff.isPending}
              onClick={() => setDeletingStaff(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              loading={deleteStaff.isPending}
              disabled={deleteStaff.isPending}
              onClick={confirmDeleteStaff}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete staff
            </Button>
          </>
        }
      >
        {deletingStaff && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="font-medium text-slate-900">
              {deletingStaff.fullName}
            </p>
            <p className="text-xs text-slate-500">{deletingStaff.email}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
