"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Ban,
  Briefcase,
  Building2,
  Check,
  FileText,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  MessagesSquare,
  Minus,
  Package,
  Radio,
  RotateCcw,
  Scale,
  ScrollText,
  ShieldCheck,
  Star,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { AccountStatusBadge } from "@/components/accounts/AccountStatus";
import {
  Avatar,
  Badge,
  Button,
  Modal,
  SearchInput,
  useToast,
} from "@/components/ui";
import { usePermissionCatalog, useSaveStaffPermissions } from "@/hooks/useStaff";
import { cn } from "@/lib/utils";
import {
  ASSIGNABLE_PERMISSION_KEYS,
  PERMISSION_MODULE_ORDER,
  STAFF_ROLE_LABELS,
  isPermissionKey,
  moduleLabel,
  roleDefaultsFor,
  type PermissionKey,
  type StaffSummary,
} from "@/types/staff";

type PermissionGroup = {
  module: string;
  label: string;
  icon: LucideIcon;
  permissions: {
    key: PermissionKey;
    name: string;
    description: string;
  }[];
};

const MODULE_ICONS: Record<string, LucideIcon> = {
  users: Users,
  technicians: Wrench,
  documents: FileText,
  companies: Building2,
  jobs: Briefcase,
  payments: Wallet,
  disputes: Scale,
  catalog: Package,
  conversations: MessagesSquare,
  chat: MessageCircle,
  ratings: Star,
  ads: Megaphone,
  broadcasts: Radio,
  dashboard: LayoutDashboard,
  audit: ScrollText,
  staff: ShieldCheck,
};

function actionLabel(key: PermissionKey): string {
  const action = key.split(".")[1] ?? key;
  return action.charAt(0).toUpperCase() + action.slice(1);
}

function PermissionCheckbox({
  checked,
  indeterminate = false,
  disabled,
  label,
  onChange,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate && !checked;
    }
  }, [indeterminate, checked]);

  const active = checked || indeterminate;

  return (
    <span
      className={cn(
        "relative inline-flex",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={label}
        className={cn(
          "h-[18px] w-[18px] cursor-pointer appearance-none rounded-[5px] border bg-white",
          "checked:border-brand-500 checked:bg-brand-500",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed",
          active ? "border-brand-500 bg-brand-500" : "border-slate-300",
        )}
      />
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-white">
        {checked ? (
          <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
        ) : indeterminate ? (
          <Minus className="h-3 w-3" strokeWidth={3} aria-hidden />
        ) : null}
      </span>
    </span>
  );
}

export function StaffPermissionsDialog({
  staff,
  canManage,
  onClose,
}: {
  staff: StaffSummary | null;
  canManage: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const { data: catalog } = usePermissionCatalog();
  const savePermissions = useSaveStaffPermissions();

  const [selected, setSelected] = useState<Set<PermissionKey>>(new Set());
  const [baseline, setBaseline] = useState<Set<PermissionKey>>(new Set());
  const [query, setQuery] = useState("");

  const open = Boolean(staff);
  const staffId = staff?.id;
  const staffPermissions = staff?.assignedPermissions ?? [];

  // Reset the draft when a different staff member is opened, or on reopen.
  // Depending on the id (not the object) keeps background refetches from
  // overwriting unsaved edits while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const initial = new Set(staffPermissions.filter(isPermissionKey));
    setSelected(new Set(initial));
    setBaseline(initial);
    setQuery("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, staffId]);

  const groups = useMemo<PermissionGroup[]>(() => {
    if (catalog && catalog.length > 0) {
      return catalog
        .map((group) => ({
          module: group.module,
          label: moduleLabel(group.module),
          icon: MODULE_ICONS[group.module] ?? ShieldCheck,
          permissions: group.permissions
            .filter((permission) => permission.key !== "staff.manage")
            .map((permission) => ({
              key: permission.key,
              name: permission.name || actionLabel(permission.key),
              description: permission.description,
            })),
        }))
        .filter((group) => group.permissions.length > 0);
    }

    return PERMISSION_MODULE_ORDER.map((module) => ({
      module,
      label: moduleLabel(module),
      icon: MODULE_ICONS[module] ?? ShieldCheck,
      permissions: ASSIGNABLE_PERMISSION_KEYS.filter((key) =>
        key.startsWith(`${module}.`),
      ).map((key) => ({
        key,
        name: actionLabel(key),
        description: "",
      })),
    })).filter((group) => group.permissions.length > 0);
  }, [catalog]);

  const allKeys = useMemo(
    () => groups.flatMap((group) => group.permissions.map((p) => p.key)),
    [groups],
  );

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;

    return groups
      .map((group) => ({
        ...group,
        permissions: group.permissions.filter(
          (permission) =>
            group.label.toLowerCase().includes(q) ||
            permission.name.toLowerCase().includes(q) ||
            permission.description.toLowerCase().includes(q),
        ),
      }))
      .filter((group) => group.permissions.length > 0);
  }, [groups, query]);

  const dirty = useMemo(() => {
    if (selected.size !== baseline.size) return true;
    for (const key of selected) {
      if (!baseline.has(key)) return true;
    }
    return false;
  }, [selected, baseline]);

  if (!staff) {
    return null;
  }

  const readOnly = !canManage || staff.superAdmin;
  const grantedCount = allKeys.filter((key) => selected.has(key)).length;
  const total = allKeys.length;
  const percent = total === 0 ? 0 : Math.round((grantedCount / total) * 100);

  const togglePermission = (key: PermissionKey) => {
    if (readOnly) return;
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleGroup = (group: PermissionGroup, enabled: boolean) => {
    if (readOnly) return;
    setSelected((current) => {
      const next = new Set(current);
      for (const permission of group.permissions) {
        if (enabled) next.add(permission.key);
        else next.delete(permission.key);
      }
      return next;
    });
  };

  const grantAll = () => {
    if (readOnly) return;
    setSelected(new Set(allKeys));
  };

  const clearAll = () => {
    if (readOnly) return;
    setSelected(new Set());
  };

  const applyDefaults = () => {
    if (readOnly) return;
    const defaults = new Set(roleDefaultsFor(staff.role).filter(isPermissionKey));
    setSelected(defaults);
  };

  const save = async () => {
    try {
      await savePermissions.mutateAsync({
        staffId: staff.id,
        permissions: Array.from(selected),
      });
      toast(`Permissions updated for ${staff.fullName}`, "success");
      onClose();
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Could not update permissions",
        "error",
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="large"
      title={readOnly ? "Staff access" : "Roles & permissions"}
      description={
        staff.superAdmin
          ? "Super Admins have implicit full access. Individual permissions cannot be changed."
          : readOnly
            ? "Read-only view of the permissions granted to this staff member."
            : "Choose exactly what this staff member can do. Changes are saved together."
      }
      footer={
        readOnly ? (
          <Button type="button" variant="secondary" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={savePermissions.isPending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              loading={savePermissions.isPending}
              disabled={savePermissions.isPending || !dirty}
              onClick={save}
            >
              Save changes
            </Button>
          </>
        )
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={staff.fullName} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-slate-900">
                {staff.fullName}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge tone="brand">{STAFF_ROLE_LABELS[staff.role]}</Badge>
                <AccountStatusBadge status={staff.status} />
              </div>
              <p className="mt-1 truncate text-xs text-slate-500">
                {staff.email ?? "No email"} · {staff.phoneNumber || "No phone"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-semibold tabular-nums text-slate-900">
                {staff.superAdmin ? "All" : grantedCount}
                {!staff.superAdmin && (
                  <span className="text-sm font-medium text-slate-400">
                    {" "}
                    / {total}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500">
                {staff.superAdmin ? "permissions" : "permissions granted"}
              </p>
            </div>
          </div>

          <div
            className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200/70"
            role="presentation"
          >
            <div
              className={cn(
                "h-full rounded-full transition-all",
                percent >= 70
                  ? "bg-emerald-500"
                  : percent >= 35
                    ? "bg-amber-500"
                    : "bg-red-500",
              )}
              style={{ width: `${staff.superAdmin ? 100 : percent}%` }}
            />
          </div>
        </div>

        {staff.status !== "active" && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <Ban className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            This account is {staff.status}. Permissions are stored but stay
            inactive until the account is reactivated.
          </div>
        )}

        {staff.superAdmin && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <span className="rounded-lg bg-white p-2 text-emerald-600 ring-1 ring-emerald-200">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Full access — implicit and locked
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Super Admins can use every part of the dashboard, including the
                reserved <code className="rounded bg-emerald-100 px-1">staff.manage</code>{" "}
                capability. No individual grants are stored.
              </p>
            </div>
          </div>
        )}

        {!staff.superAdmin && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search permissions"
                />
              </div>
              {!readOnly && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={grantAll}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    Grant all
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={clearAll}
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden />
                    Clear all
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={applyDefaults}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Role defaults
                  </Button>
                </div>
              )}
            </div>

            {!readOnly && selected.size === 0 && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                With no permissions selected, this staff member can sign in but
                cannot open any dashboard module.
              </p>
            )}

            <div className="grid items-start gap-4 md:grid-cols-2">
              {visibleGroups.map((group) => {
                const GroupIcon = group.icon;
                const enabledCount = group.permissions.filter((permission) =>
                  selected.has(permission.key),
                ).length;
                const allEnabled = enabledCount === group.permissions.length;
                const someEnabled = enabledCount > 0 && !allEnabled;

                return (
                  <section
                    key={group.module}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <header className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                      <span className="rounded-lg bg-white p-1.5 text-slate-500 ring-1 ring-slate-200">
                        <GroupIcon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {group.label}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {enabledCount} of {group.permissions.length} granted
                        </p>
                      </div>
                      <PermissionCheckbox
                        checked={allEnabled}
                        indeterminate={someEnabled}
                        disabled={readOnly}
                        label={`Toggle all ${group.label} permissions`}
                        onChange={() => toggleGroup(group, !allEnabled)}
                      />
                    </header>

                    <ul className="divide-y divide-slate-100">
                      {group.permissions.map((permission) => {
                        const enabled = selected.has(permission.key);

                        return (
                          <li key={permission.key}>
                            <label
                              className={cn(
                                "flex items-start gap-3 px-4 py-2.5 transition-colors",
                                readOnly
                                  ? "cursor-default"
                                  : "cursor-pointer hover:bg-slate-50",
                              )}
                            >
                              <PermissionCheckbox
                                checked={enabled}
                                disabled={readOnly}
                                label={permission.name}
                                onChange={() => togglePermission(permission.key)}
                                className="mt-0.5"
                              />
                              <span className="min-w-0">
                                <span className="block text-sm font-medium text-slate-800">
                                  {permission.name}
                                </span>
                                {permission.description && (
                                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                                    {permission.description}
                                  </span>
                                )}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>

            {visibleGroups.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No permissions match “{query}”
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try a different search term.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
