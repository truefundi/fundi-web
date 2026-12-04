"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Plus, Users, ShieldCheck, UserCheck, Wrench } from "lucide-react";
import { USER_ROLES, USER_ROLE_LABELS, type UserRole } from "@/types/user";
import {
  AccountStatusAction,
  AccountStatusBadge,
} from "@/components/accounts/AccountStatus";
import { UserFormDialog } from "@/components/users/UserFormDialog";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { DEFAULT_PAGE_SIZE } from "@/config/pagination";
import { useUpdateUserStatus, useUsers } from "@/hooks/useUsers";
import { useDebouncedValue, useUrlFilters } from "@/hooks/useUrlFilters";
import { cn, formatDate, formatPhone } from "@/lib/utils";
import {
  ACCOUNT_STATUSES,
  ACCOUNT_STATUS_LABEL,
  type AccountStatus,
} from "@/types/customer";

const FILTER_KEYS = ["search", "role", "status"] as const;
const STAFF_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"];
type RoleFilterValue = "CUSTOMER" | "TECHNICIAN" | "STAFF";

const DROPDOWN_ROLE_OPTIONS: { value: RoleFilterValue; label: string }[] = [
  { value: "CUSTOMER", label: USER_ROLE_LABELS.CUSTOMER ?? "Customer" },
  { value: "TECHNICIAN", label: USER_ROLE_LABELS.TECHNICIAN ?? "Technician" },
  { value: "STAFF", label: "Staff" },
];

function isStaffRole(role: string | undefined): role is UserRole {
  return Boolean(role && STAFF_ROLES.includes(role as UserRole));
}

function StatCard({
  label,
  value,
  icon,
  iconClassName,
  active = false,
  onClick,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconClassName: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="group w-full rounded-xl text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <Card
        className={cn(
          "flex cursor-pointer items-center justify-between gap-3 p-4 transition-colors sm:p-5",
          "hover:border-slate-300 hover:bg-slate-50/70",
          active && "border-brand-500 bg-brand-50/40 ring-1 ring-brand-500",
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 group-hover:text-slate-700">
            {label}
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900 sm:text-2xl">
            {value}
          </p>
        </div>
        <div className={cn("shrink-0 rounded-xl p-2.5 sm:p-3", iconClassName)}>
          {icon}
        </div>
      </Card>
    </button>
  );
}

export function UsersView() {
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useState(values.search ?? "");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    if (debouncedSearch !== (values.search ?? "")) {
      setParams({ search: debouncedSearch });
    }
  }, [debouncedSearch, values.search, setParams]);

  const roleFilter: RoleFilterValue | undefined =
    values.role === "STAFF" || isStaffRole(values.role)
      ? "STAFF"
      : values.role === "CUSTOMER" || values.role === "TECHNICIAN"
        ? values.role
        : undefined;

  const apiRole: UserRole | undefined =
    roleFilter === "CUSTOMER" || roleFilter === "TECHNICIAN"
      ? roleFilter
      : undefined;

  const status = ACCOUNT_STATUSES.find(
    (candidate) => candidate === values.status,
  );

  // Main table query
  const { data, isLoading, isError, error, refetch, isFetching } = useUsers({
    search: values.search,
    role: apiRole,
    status,
    page,
    pageSize: roleFilter === "STAFF" ? 100 : DEFAULT_PAGE_SIZE,
  });

  // Unfiltered totals per role so summary cards stay accurate and constant
  const allUsersQuery = useUsers({ page: 1, pageSize: 1 });
  const customersQuery = useUsers({ role: "CUSTOMER", page: 1, pageSize: 1 });
  const techniciansQuery = useUsers({ role: "TECHNICIAN", page: 1, pageSize: 1 });
  const superAdminsQuery = useUsers({ role: "SUPER_ADMIN", page: 1, pageSize: 1 });
  const adminsQuery = useUsers({ role: "ADMIN", page: 1, pageSize: 1 });
  const accountantsQuery = useUsers({ role: "ACCOUNTANT", page: 1, pageSize: 1 });

  const updateStatus = useUpdateUserStatus();
  const hasFilters = Boolean(values.search || roleFilter || status);

  const rawItems = data?.items ?? [];
  const items =
    roleFilter === "STAFF"
      ? rawItems.filter((u) => isStaffRole(u.role))
      : rawItems;

  const activePage = data?.page ?? page;
  const activePageSize = data?.pageSize ?? DEFAULT_PAGE_SIZE;

  const isSummaryLoading =
    allUsersQuery.isLoading ||
    customersQuery.isLoading ||
    techniciansQuery.isLoading ||
    superAdminsQuery.isLoading ||
    adminsQuery.isLoading ||
    accountantsQuery.isLoading;

  const totalUsersCount = allUsersQuery.data?.total ?? 0;
  const customerCount = customersQuery.data?.total ?? 0;
  const technicianCount = techniciansQuery.data?.total ?? 0;
  const staffCount =
    (superAdminsQuery.data?.total ?? 0) +
    (adminsQuery.data?.total ?? 0) +
    (accountantsQuery.data?.total ?? 0);

  const displayTotal =
    roleFilter === "STAFF" ? staffCount : data?.total ?? items.length;

  return (
    <>
      <PageHeader
        title="Users Directory"
        description="View and manage all system user accounts, customers, technicians, and staff."
        actions={
          <Button onClick={() => setIsAddUserOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add user
          </Button>
        }
      />

      {/* Responsive & Interactive Summary Cards Grid */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={isSummaryLoading ? "..." : totalUsersCount}
          active={!roleFilter}
          onClick={() => setParams({ role: undefined })}
          icon={<Users className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconClassName="bg-brand-50 text-brand-600"
        />
        <StatCard
          label="Customers"
          value={isSummaryLoading ? "..." : customerCount}
          active={roleFilter === "CUSTOMER"}
          onClick={() =>
            setParams({
              role: roleFilter === "CUSTOMER" ? undefined : "CUSTOMER",
            })
          }
          icon={<UserCheck className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="Technicians"
          value={isSummaryLoading ? "..." : technicianCount}
          active={roleFilter === "TECHNICIAN"}
          onClick={() =>
            setParams({
              role: roleFilter === "TECHNICIAN" ? undefined : "TECHNICIAN",
            })
          }
          icon={<Wrench className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="All Staff"
          value={isSummaryLoading ? "..." : staffCount}
          active={roleFilter === "STAFF"}
          onClick={() =>
            setParams({
              role: roleFilter === "STAFF" ? undefined : "STAFF",
            })
          }
          icon={<ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />}
          iconClassName="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Search & Dropdown Filters */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name, phone or email"
          className="w-full lg:w-96"
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 items-center gap-2 sm:flex-initial">
            <label
              htmlFor="users-role-filter"
              className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Role
            </label>
            <Select
              id="users-role-filter"
              value={roleFilter ?? ""}
              onChange={(e) =>
                setParams({
                  role: (e.target.value || undefined) as
                    | RoleFilterValue
                    | undefined,
                })
              }
              className="w-full min-w-[155px] sm:w-auto"
            >
              <option value="">All Roles</option>
              {DROPDOWN_ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-1 items-center gap-2 sm:flex-initial">
            <label
              htmlFor="users-status-filter"
              className="shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Status
            </label>
            <Select
              id="users-status-filter"
              value={status ?? ""}
              onChange={(e) =>
                setParams({
                  status: (e.target.value || undefined) as
                    | AccountStatus
                    | undefined,
                })
              }
              className="w-full min-w-[145px] sm:w-auto"
            >
              <option value="">All Statuses</option>
              {ACCOUNT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ACCOUNT_STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          </div>

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setParams({ search: "", role: undefined, status: undefined });
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      <Card
        className={cn(
          "overflow-hidden",
          isFetching && !isLoading && "opacity-70 transition-opacity",
        )}
      >
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "No users yet."
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th className="w-12">#</Th>
                  <Th>User</Th>
                  <Th>Contact</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th>Joined</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading || !data ? (
                  <TableSkeleton columns={7} />
                ) : (
                  items.map((user, index) => {
                    const rowNumber =
                      (activePage - 1) * activePageSize + index + 1;

                    return (
                      <Tr key={`${user.role}-${user.id}`}>
                        <Td className="whitespace-nowrap text-xs font-medium text-slate-400">
                          {rowNumber}
                        </Td>
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={user.name} />
                            <p className="truncate font-medium text-slate-900">
                              {user.name}
                            </p>
                          </div>
                        </Td>
                        <Td>
                          <p className="whitespace-nowrap text-slate-900">
                            {formatPhone(user.phone) || "No phone"}
                          </p>
                          <p className="whitespace-nowrap text-xs text-slate-500">
                            {user.email ?? "No email"}
                          </p>
                        </Td>
                        <Td className="font-medium text-slate-600">
                          {USER_ROLE_LABELS[
                            user.role as keyof typeof USER_ROLE_LABELS
                          ] ?? user.role}
                        </Td>
                        <Td>
                          <AccountStatusBadge status={user.status} />
                        </Td>
                        <Td className="whitespace-nowrap text-slate-600">
                          {formatDate(user.createdAt)}
                        </Td>
                        <Td className="text-right">
                          <AccountStatusAction
                            name={user.name}
                            status={user.status}
                            loading={updateStatus.isPending}
                            onChange={(next) =>
                              updateStatus.mutateAsync({
                                id: user.id,
                                role: user.role,
                                status: next,
                              })
                            }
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
                page={data.page}
                pageSize={
                  roleFilter === "STAFF" ? items.length || data.pageSize : data.pageSize
                }
                total={displayTotal}
                onPageChange={(nextPage) => setParams({ page: nextPage })}
              />
            )}
          </>
        )}
      </Card>

      <UserFormDialog
        open={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
      />
    </>
  );
}