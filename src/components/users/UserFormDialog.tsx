'use client';

import { useEffect, useId, useState } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  useToast,
} from '@/components/ui';
import { useCreateStaff, useUpdateStaff } from '@/hooks/useStaff';
import {
  STAFF_ROLES,
  STAFF_ROLE_LABELS,
  type StaffRole,
  type StaffSummary,
} from '@/types/staff';

type StaffFormValues = {
  name: string;
  email: string;
  phone: string;
  role: StaffRole | '';
};

const createEmptyForm = (staff?: StaffSummary | null): StaffFormValues => ({
  name: staff?.fullName ?? '',
  email: staff?.email ?? '',
  phone: staff?.phoneNumber ?? '',
  role: staff?.role ?? '',
});

type Errors = Partial<Record<keyof StaffFormValues, string>>;

function validate(input: StaffFormValues): Errors {
  const errors: Errors = {};

  if (!input.name.trim()) {
    errors.name = 'Enter a full name.';
  }
  if (!input.email.trim() || !input.email.includes('@')) {
    errors.email = 'Enter a valid email address.';
  }
  if (!input.phone.trim()) {
    errors.phone = 'Enter a phone number.';
  }
  if (!input.role) {
    errors.role = 'Select a staff role.';
  }

  return errors;
}

type CreatedAccountSummary = {
  name: string;
  email: string;
  role: StaffRole;
  defaultsApplied: boolean;
};

export function UserFormDialog({
  open,
  onClose,
  staff,
}: {
  open: boolean;
  onClose: () => void;
  staff?: StaffSummary | null;
}) {
  const id = useId();
  const toast = useToast();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();

  const isEditing = Boolean(staff);

  const [input, setInput] = useState<StaffFormValues>(() =>
    createEmptyForm(staff),
  );
  const [touched, setTouched] = useState(false);
  const [createdAccount, setCreatedAccount] =
    useState<CreatedAccountSummary | null>(null);

  useEffect(() => {
    if (!open) return;
    setInput(createEmptyForm(staff));
    setTouched(false);
    setCreatedAccount(null);
  }, [open, staff]);

  const set = <K extends keyof StaffFormValues>(
    key: K,
    value: StaffFormValues[K],
  ) => {
    setInput((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const isPending = createStaff.isPending || updateStaff.isPending;

  const save = async () => {
    setTouched(true);
    const validationErrors = validate(input);

    if (Object.keys(validationErrors).length > 0 || !input.role) {
      return;
    }

    const name = input.name.trim();
    const email = input.email.trim();
    const phone = input.phone.trim();
    const role = input.role;

    try {
      if (isEditing && staff) {
        const result = await updateStaff.mutateAsync({
          id: staff.id,
          name,
          email,
          phone,
          role,
          previousRole: staff.role,
        });

        if (!result.defaultsApplied) {
          toast(
            `${name} updated, but role defaults could not be applied. Open Permissions for this staff member and use "Role defaults" to retry.`,
            'error',
          );
        } else {
          toast(`${name} updated successfully`, 'success');
        }
        onClose();
        return;
      }

      const result = await createStaff.mutateAsync({
        name,
        email,
        phone,
        role,
      });

      toast(`${name} added to staff`, 'success');
      setCreatedAccount({
        name,
        email,
        role,
        defaultsApplied: result.defaultsApplied,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : isEditing
            ? 'Could not update staff account'
            : 'Could not create staff account';
      toast(message, 'error');
    }
  };

  const errors = touched ? validate(input) : {};

  if (createdAccount) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title="Staff account created"
        description="The account is ready. The staff member sets their password through the password-reset SMS flow and enrolls an authenticator app on first sign-in."
        footer={<Button onClick={onClose}>Done</Button>}
      >
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Staff member
            </span>
            <span className="font-medium text-slate-900">
              {createdAccount.name} (
              {STAFF_ROLE_LABELS[createdAccount.role]})
            </span>
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-500">
              Email address
            </span>
            <span className="font-mono text-slate-900">
              {createdAccount.email}
            </span>
          </div>

          {createdAccount.defaultsApplied ? (
            <p className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {STAFF_ROLE_LABELS[createdAccount.role]} default permissions were
              applied. You can fine-tune each permission from the Permissions
              button in the staff table.
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden
              />
              The account was created, but default permissions could not be
              applied. Open Permissions for this staff member and use &quot;Role
              defaults&quot; to retry.
            </p>
          )}

          <p className="pt-1 text-xs text-slate-500">
            Share the email address with the staff member. They can request a
            password reset from the sign-in screen.
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit staff member' : 'Add staff member'}
      description={
        isEditing
          ? "Update contact details or role. Changing a role applies that role's default permissions."
          : 'Create an internal account. The staff member sets their password later through the reset flow.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={save} loading={isPending} disabled={isPending}>
            {isEditing ? 'Save changes' : 'Add staff member'}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <Field label="Full Name" htmlFor={`${id}-name`} error={errors.name}>
          <Input
            id={`${id}-name`}
            value={input.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Jean Bosco"
            invalid={Boolean(errors.name)}
          />
        </Field>

        <Field
          label="Email Address"
          htmlFor={`${id}-email`}
          error={errors.email}
          hint="Required for staff sign-in and password recovery."
        >
          <Input
            id={`${id}-email`}
            type="email"
            value={input.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="e.g. jean@fundi.rw"
            invalid={Boolean(errors.email)}
          />
        </Field>

        <Field
          label="Phone Number"
          htmlFor={`${id}-phone`}
          error={errors.phone}
        >
          <Input
            id={`${id}-phone`}
            value={input.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="e.g. +250 788 000 000"
            invalid={Boolean(errors.phone)}
          />
        </Field>

        <Field
          label="Staff Role"
          htmlFor={`${id}-role`}
          error={errors.role}
          hint={
            input.role === 'SUPER_ADMIN'
              ? 'Super Admins always have full access. Their stored permission grants are cleared.'
              : 'The role is a label that supplies the starting permission set. You can adjust it afterwards.'
          }
        >
          <Select
            id={`${id}-role`}
            value={input.role}
            onChange={(e) => set('role', e.target.value as StaffRole)}
            invalid={Boolean(errors.role)}
          >
            <option value="">Select staff role</option>
            {STAFF_ROLES.map((role) => (
              <option key={role} value={role}>
                {STAFF_ROLE_LABELS[role]}
              </option>
            ))}
          </Select>
        </Field>
      </form>
    </Modal>
  );
}
