'use client';

import { useEffect, useState } from 'react';
import { Percent, User, Lock, Moon, Sun, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Textarea, useToast } from '@/components/ui';
import {
  DEFAULT_COMMISSION_RATE_PERCENT,
  useCommissionSettings,
} from '@/context/CommissionSettingsContext';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/lib/auth-service';
import { api, unwrap } from '@/lib/api/client';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { useTheme } from '@/context/ThemeContext';

type ManagedPaymentMethod = {
  id: string;
  code: string;
  name: string;
  paymentCode: string | null;
  instructions: string | null;
  isEnabled: boolean;
  sortOrder: number;
};

type PaymentMethodDraft = Omit<ManagedPaymentMethod, 'id'>;

const EMPTY_PAYMENT_METHOD: PaymentMethodDraft = {
  code: '',
  name: '',
  paymentCode: '',
  instructions: '',
  isEnabled: true,
  sortOrder: 0,
};

export function SettingsView() {
  const toast = useToast();
  const { commissionRatePercent, isLoaded, storageError, setCommissionRatePercent } = useCommissionSettings();
  const { user, reloadUser } = useAuth();
  const { mode, setMode } = useTheme();

  const [value, setValue] = useState(String(DEFAULT_COMMISSION_RATE_PERCENT));
  const [error, setError] = useState('');

  // Profile form state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [profilePending, setProfilePending] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordPending, setPasswordPending] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<ManagedPaymentMethod[]>([]);
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true);
  const [paymentMethodsError, setPaymentMethodsError] = useState('');
  const [paymentMethodPending, setPaymentMethodPending] = useState<string | null>(null);
  const [newPaymentMethod, setNewPaymentMethod] = useState<PaymentMethodDraft>(EMPTY_PAYMENT_METHOD);

  useEffect(() => {
    let active = true;
    void unwrap(api.get<ManagedPaymentMethod[]>('/admin/payment-methods'))
      .then((methods) => {
        if (active) setPaymentMethods(methods);
      })
      .catch((cause: unknown) => {
        if (active) {
          setPaymentMethodsError(
            cause instanceof Error ? cause.message : 'Could not load payment methods.',
          );
        }
      })
      .finally(() => {
        if (active) setPaymentMethodsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isLoaded) setValue(String(commissionRatePercent));
  }, [commissionRatePercent, isLoaded]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName ?? '');
      setEmail(user.email ?? '');
    }
  }, [user]);

  function saveCommission(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rate = Number(value);
    if (value.trim() === '' || !Number.isFinite(rate) || rate < 0 || rate > 100) {
      setError('Enter a commission rate from 0% to 100%.');
      return;
    }

    try {
      setCommissionRatePercent(rate);
      setError('');
      toast('Commission rate saved in this browser.');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the commission rate.';
      setError(message);
      toast(message, 'error');
    }
  }

  function resetCommission() {
    try {
      setCommissionRatePercent(DEFAULT_COMMISSION_RATE_PERCENT);
      setValue(String(DEFAULT_COMMISSION_RATE_PERCENT));
      setError('');
      toast('Commission rate reset to 30%.');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not reset the commission rate.';
      setError(message);
      toast(message, 'error');
    }
  }

  async function handleUpdateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setProfilePending(true);
    try {
      await unwrap(api.patch(`/users/${user.id}`, {
        fullName: fullName.trim(),
        email: email.trim(),
      }));
      await reloadUser();
      toast('Account details updated successfully.');
    } catch (cause) {
      toast(cause instanceof Error ? cause.message : 'Could not update profile.', 'error');
    } finally {
      setProfilePending(false);
    }
  }

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordError('');
    setPasswordPending(true);
    try {
      const result = await authService.changePassword(currentPassword, newPassword);
      if (result.error) {
        setPasswordError(result.error);
        toast(result.error, 'error');
        return;
      }
      toast('Password updated successfully. Please sign in again.');
      setTimeout(() => window.location.href = '/login', 1500);
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : 'Could not change password.';
      setPasswordError(msg);
      toast(msg, 'error');
    } finally {
      setPasswordPending(false);
    }
  }

  function updatePaymentMethod(
    id: string,
    changes: Partial<ManagedPaymentMethod>,
  ) {
    setPaymentMethods((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...changes } : item,
      ),
    );
  }

  async function savePaymentMethod(method: ManagedPaymentMethod) {
    setPaymentMethodPending(method.id);
    try {
      const saved = await unwrap(
        api.patch<ManagedPaymentMethod>(
          `/admin/payment-methods/${method.id}`,
          {
            name: method.name.trim(),
            isEnabled: method.isEnabled,
            sortOrder: method.sortOrder,
            paymentCode: method.paymentCode?.trim() || null,
            instructions: method.instructions?.trim() || null,
          },
        ),
      );
      updatePaymentMethod(method.id, saved);
      toast(`${saved.name} settings saved.`);
    } catch (cause) {
      toast(cause instanceof Error ? cause.message : 'Could not save payment method.', 'error');
    } finally {
      setPaymentMethodPending(null);
    }
  }

  async function addPaymentMethod(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentMethodPending('new');
    try {
      const created = await unwrap(
        api.post<ManagedPaymentMethod>('/admin/payment-methods', {
          ...newPaymentMethod,
          code: newPaymentMethod.code.trim().toUpperCase(),
          name: newPaymentMethod.name.trim(),
          paymentCode: newPaymentMethod.paymentCode?.trim() || null,
          instructions: newPaymentMethod.instructions?.trim() || null,
        }),
      );
      setPaymentMethods((current) => [...current, created]);
      setNewPaymentMethod(EMPTY_PAYMENT_METHOD);
      toast(`${created.name} added.`);
    } catch (cause) {
      toast(cause instanceof Error ? cause.message : 'Could not add payment method.', 'error');
    } finally {
      setPaymentMethodPending(null);
    }
  }

  async function removePaymentMethod(method: ManagedPaymentMethod) {
    if (!window.confirm(`Remove ${method.name} from customer checkout?`)) return;
    setPaymentMethodPending(method.id);
    try {
      await unwrap(api.delete<{ id: string; deleted: boolean }>(`/admin/payment-methods/${method.id}`));
      setPaymentMethods((current) => current.filter((item) => item.id !== method.id));
      toast(`${method.name} removed.`);
    } catch (cause) {
      toast(cause instanceof Error ? cause.message : 'Could not remove payment method.', 'error');
    } finally {
      setPaymentMethodPending(null);
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Manage business rules, user account, security, and theme preferences." />

      <div className="space-y-6 max-w-3xl">
        {/* Commission Rate Card */}
        <Card>
          <CardHeader
            title="Commission rate"
            description="Set Fundi’s share of the booking fee. The remainder goes to the technician."
            action={
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Percent className="h-5 w-5" aria-hidden />
              </span>
            }
          />
          <CardBody>
            <form onSubmit={saveCommission} className="space-y-5">
              <Field
                label="Fundi commission (%)"
                htmlFor="commission-rate"
                hint="Enter a value from 0 to 100. Decimals are supported."
                error={error || storageError || undefined}
              >
                <Input
                  id="commission-rate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  inputMode="decimal"
                  value={value}
                  onChange={(event) => {
                    setValue(event.target.value);
                    setError('');
                  }}
                  disabled={!isLoaded}
                  invalid={Boolean(error || storageError)}
                  required
                />
              </Field>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" loading={!isLoaded}>
                  Save commission rate
                </Button>
                <Button type="button" variant="secondary" onClick={resetCommission} disabled={!isLoaded}>
                  Reset to 30%
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Customer payment methods"
            description="Enable the payment options customers can use and manage the instructions shown during checkout."
          />
          <CardBody>
            {paymentMethodsLoading ? (
              <p className="text-sm text-slate-500">Loading payment methods…</p>
            ) : paymentMethodsError ? (
              <p className="text-sm text-red-600" role="alert">{paymentMethodsError}</p>
            ) : (
              <div className="space-y-6">
                {paymentMethods.map((method) => (
                    <section key={method.id} className="space-y-4 rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">{method.name}</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Code: <span className="font-mono">{method.code}</span>. Customers only see enabled methods.
                          </p>
                        </div>
                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={method.isEnabled}
                            onChange={(event) =>
                              updatePaymentMethod(method.id, { isEnabled: event.target.checked })
                            }
                            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                          />
                          Enabled
                        </label>
                      </div>

                      <Field
                        label="Display name"
                        htmlFor={`payment-name-${method.id}`}
                      >
                        <Input
                          id={`payment-name-${method.id}`}
                          value={method.name}
                          maxLength={100}
                          onChange={(event) =>
                            updatePaymentMethod(method.id, { name: event.target.value })
                          }
                        />
                      </Field>
                      <Field
                        label="Payment code or pay-to number"
                        htmlFor={`payment-code-${method.id}`}
                        hint="Customers see this code when paying. Leave empty only if instructions explain another way to pay."
                      >
                        <Input
                          id={`payment-code-${method.id}`}
                          value={method.paymentCode ?? ''}
                          maxLength={120}
                          onChange={(event) =>
                            updatePaymentMethod(method.id, { paymentCode: event.target.value })
                          }
                        />
                      </Field>
                      <Field
                        label="Payment instructions"
                        htmlFor={`payment-instructions-${method.id}`}
                        hint="These instructions appear in the mobile checkout."
                      >
                        <Textarea
                          id={`payment-instructions-${method.id}`}
                          value={method.instructions ?? ''}
                          maxLength={1000}
                          onChange={(event) =>
                            updatePaymentMethod(method.id, { instructions: event.target.value })
                          }
                        />
                      </Field>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          loading={paymentMethodPending === method.id}
                          onClick={() => void savePaymentMethod(method)}
                        >
                          Save {method.name}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={paymentMethodPending === method.id}
                          onClick={() => void removePaymentMethod(method)}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </section>
                ))}

                <form onSubmit={addPaymentMethod} className="space-y-4 rounded-xl border border-dashed border-slate-300 p-4">
                  <h3 className="font-semibold text-slate-900">Add a payment method</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Method code" htmlFor="new-payment-code" hint="Use a stable code, e.g. BANK_TRANSFER.">
                      <Input
                        id="new-payment-code"
                        value={newPaymentMethod.code}
                        maxLength={40}
                        pattern="[A-Za-z0-9][A-Za-z0-9_]{1,39}"
                        onChange={(event) =>
                          setNewPaymentMethod((current) => ({
                            ...current,
                            code: event.target.value.toUpperCase(),
                          }))
                        }
                        required
                      />
                    </Field>
                    <Field label="Display name" htmlFor="new-payment-name">
                      <Input
                        id="new-payment-name"
                        value={newPaymentMethod.name}
                        maxLength={100}
                        onChange={(event) =>
                          setNewPaymentMethod((current) => ({ ...current, name: event.target.value }))
                        }
                        required
                      />
                    </Field>
                  </div>
                  <Field label="Payment code or pay-to number" htmlFor="new-payment-paycode">
                    <Input
                      id="new-payment-paycode"
                      value={newPaymentMethod.paymentCode ?? ''}
                      maxLength={120}
                      onChange={(event) =>
                        setNewPaymentMethod((current) => ({ ...current, paymentCode: event.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Payment instructions" htmlFor="new-payment-instructions">
                    <Textarea
                      id="new-payment-instructions"
                      value={newPaymentMethod.instructions ?? ''}
                      maxLength={1000}
                      required={newPaymentMethod.isEnabled && !newPaymentMethod.paymentCode?.trim()}
                      onChange={(event) =>
                        setNewPaymentMethod((current) => ({ ...current, instructions: event.target.value }))
                      }
                    />
                  </Field>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={newPaymentMethod.isEnabled}
                      onChange={(event) =>
                        setNewPaymentMethod((current) => ({ ...current, isEnabled: event.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    Enable for customer checkout
                  </label>
                  <Button type="submit" loading={paymentMethodPending === 'new'}>
                    <Plus className="mr-1 h-4 w-4" />
                    Add payment method
                  </Button>
                </form>
              </div>
            )}
          </CardBody>
        </Card>

        {/* User Account & Profile Update Card */}
        <Card>
          <CardHeader
            title="User account"
            description="Update your administrator name and email address."
            action={
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <User className="h-5 w-5" aria-hidden />
              </span>
            }
          />
          <CardBody>
            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <Field label="Full Name" htmlFor="settings-name">
                <Input
                  id="settings-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Email Address" htmlFor="settings-email">
                <Input
                  id="settings-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
              <Button type="submit" loading={profilePending}>
                Update account
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* Change Password Card */}
        <Card>
          <CardHeader
            title="Change password"
            description="Update your password securely using your current password."
            action={
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Lock className="h-5 w-5" aria-hidden />
              </span>
            }
          />
          <CardBody>
            <form onSubmit={handleChangePassword} className="space-y-5">
              <Field label="Current Password" htmlFor="settings-current-password">
                <PasswordInput
                  id="settings-current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </Field>
              <Field label="New Password" htmlFor="settings-new-password">
                <PasswordInput
                  id="settings-new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </Field>
              <Field label="Confirm New Password" htmlFor="settings-confirm-password">
                <PasswordInput
                  id="settings-confirm-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </Field>
              {passwordError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {passwordError}
                </p>
              )}
              <Button type="submit" loading={passwordPending}>
                Change password
              </Button>
            </form>
          </CardBody>
        </Card>

        {/* Theme Preferences Card */}
        <Card>
          <CardHeader
            title="Theme preference"
            description="Switch between light and dark mode for the admin dashboard."
            action={
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                {mode === 'dark' ? <Moon className="h-5 w-5" aria-hidden /> : <Sun className="h-5 w-5" aria-hidden />}
              </span>
            }
          />
          <CardBody>
            <div className="flex items-center gap-3">
<Button
  type="button"
  variant={mode === 'light' ? 'primary' : 'secondary'}
  onClick={() => setMode('light')}
>
  Light mode
</Button>
<Button
  type="button"
  variant={mode === 'dark' ? 'primary' : 'secondary'}
  onClick={() => setMode('dark')}
>
  Dark mode
</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
}

