'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/lib/auth-service';
import { setUnauthorizedHandler } from '@/lib/api-client';
import { staffKeys, useMyStaffAccess } from '@/hooks/useStaff';
import type { AdminUser, StaffAuthRole } from '@/types/auth';
import type { PermissionKey } from '@/types/staff';

interface ActionResult {
  ok: boolean;
  error?: string;
  otp?: string;
}

interface AuthenticatorSetup {
  otpauthUri: string;
  secret: string;
}

const SUPER_ADMIN_EMAIL = 'superadmin@fundi.rw';
const SUPER_ADMIN_ID = '5becebe8-00ea-4ada-9443-cf3426b0f19f';

function normalizeStaffRole(value: unknown): StaffAuthRole | undefined {
  const upper = String(value ?? '').toUpperCase().trim();
  if (
    upper === 'SUPER_ADMIN' ||
    upper === 'ADMIN' ||
    upper === 'ACCOUNTANT' ||
    upper === 'SUPPORT'
  ) {
    return upper;
  }
  return undefined;
}

function enrichAdminUser(rawUser: AdminUser | null): AdminUser | null {
  if (!rawUser) return null;

  const normalizedEmail = rawUser.email?.toLowerCase().trim();
  const isSuperAdmin =
    normalizedEmail === SUPER_ADMIN_EMAIL ||
    rawUser.id === SUPER_ADMIN_ID ||
    rawUser.fullName?.toLowerCase().trim() === 'super admin';

  if (isSuperAdmin) {
    return {
      ...rawUser,
      role: 'SUPER_ADMIN',
      staffRole: 'SUPER_ADMIN',
    };
  }

  const resolvedRole =
    normalizeStaffRole(rawUser.staffRole) ??
    normalizeStaffRole(rawUser.role) ??
    'ADMIN';

  return {
    ...rawUser,
    role: resolvedRole,
    staffRole: resolvedRole,
  };
}

interface AuthContextValue {
  user: AdminUser | null;
  isLoading: boolean;
  /** Effective backend grants for the signed-in staff member. */
  permissions: PermissionKey[];
  isSuperAdmin: boolean;
  isPermissionsLoading: boolean;
  hasPermission: (permission: PermissionKey) => boolean;
  refreshPermissions: () => Promise<void>;
  authenticatorSetup: AuthenticatorSetup | null;
  isTwoFactorPending: boolean;
  devOtpEmail: string | null;
  devOtp: string | null;
  isDevOtpEnabled: boolean;
  login: (email: string, password: string) => Promise<ActionResult>;
  requestDevOtp: (email: string) => Promise<ActionResult>;
  verifyDevOtp: (otp: string) => Promise<ActionResult>;
  verifyCode: (code: string) => Promise<ActionResult>;
  logout: () => void;
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const isDevOtpEnabled = process.env.NODE_ENV === 'development';

function isAuthAwareRoute(pathname: string) {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    pathname === '/login' ||
    pathname === '/verify-2fa' ||
    pathname === '/forgot-password'
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [user, setUserState] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(() => isAuthAwareRoute(pathname));
  const [authenticatorSetup, setAuthenticatorSetup] =
    useState<AuthenticatorSetup | null>(null);
  const [isTwoFactorPending, setIsTwoFactorPending] = useState(false);

  const [devOtpEmail, setDevOtpEmail] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const setUser = useCallback((nextUser: AdminUser | null) => {
    setUserState(enrichAdminUser(nextUser));
  }, []);

  const clearPermissionCache = useCallback(() => {
    queryClient.removeQueries({ queryKey: staffKeys.me });
  }, [queryClient]);

  // Grants are loaded separately from the login/session payload because the API
  // resolves them live from the database on every request.
  const accessQuery = useMyStaffAccess(Boolean(user));
  const permissions = useMemo<PermissionKey[]>(
    () => (user ? accessQuery.data?.effectivePermissions ?? [] : []),
    [user, accessQuery.data],
  );
  const isSuperAdmin = Boolean(
    user &&
      (accessQuery.data?.superAdmin ?? user.role === 'SUPER_ADMIN'),
  );
  const isPermissionsLoading = Boolean(user) && accessQuery.isPending;
  const hasPermission = useCallback(
    (permission: PermissionKey) =>
      isSuperAdmin || permissions.includes(permission),
    [isSuperAdmin, permissions],
  );
  const refreshPermissions = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: staffKeys.me });
  }, [queryClient]);

  const logout = useCallback(() => {
    void authService.logout();

    setUser(null);
    clearPermissionCache();
    setAuthenticatorSetup(null);
    setIsTwoFactorPending(false);
    setDevOtpEmail(null);
    setDevOtp(null);

    router.replace('/login');
  }, [clearPermissionCache, router, setUser]);

  useEffect(() => {
    // Public landing pages do not need an admin session check on initial load.
    if (!isAuthAwareRoute(pathname)) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    async function restoreSession() {
      try {
        const { data } = await authService.me();

        if (active && data) {
          setUser(data);
        }
      } catch {
        // Ignore restore errors; protected routes handle unauthenticated state
      }
    }

    void restoreSession().finally(() => {
      if (active) setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [pathname, setUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      clearPermissionCache();
      setAuthenticatorSetup(null);
      setIsTwoFactorPending(false);
      setDevOtpEmail(null);
      setDevOtp(null);
      if (
        window.location.pathname.startsWith('/admin') ||
        window.location.pathname === '/dashboard'
      ) {
        router.replace('/login');
      }
    };

    setUnauthorizedHandler(handleUnauthorized);

    return () => setUnauthorizedHandler(null);
  }, [clearPermissionCache, router, setUser]);

  const login = async (
    email: string,
    password: string,
  ): Promise<ActionResult> => {
    const { data, error } = await authService.login(email, password);

    if (error || !data) {
      return {
        ok: false,
        error: error || 'Unable to sign in. Please try again.',
      };
    }

    setDevOtpEmail(null);
    setDevOtp(null);

    if (data.enrollmentRequired) {
      if (!data.otpauthUri || !data.secret) {
        return {
          ok: false,
          error: 'Authenticator setup information was not returned by the server.',
        };
      }

      setAuthenticatorSetup({
        otpauthUri: data.otpauthUri,
        secret: data.secret,
      });
    } else {
      setAuthenticatorSetup(null);
    }

    setIsTwoFactorPending(true);
    return { ok: true };
  };

  const requestDevOtp = async (email: string): Promise<ActionResult> => {
    if (!isDevOtpEnabled) {
      return {
        ok: false,
        error: 'Development OTP login is not available.',
      };
    }

    const { data, error } = await authService.requestDevOtp(email);

    if (error || !data) {
      return {
        ok: false,
        error: error || 'Unable to request development OTP.',
      };
    }

    setAuthenticatorSetup(null);
    setIsTwoFactorPending(false);
    setDevOtpEmail(email);
    setDevOtp(data.otp);

    return {
      ok: true,
      otp: data.otp,
    };
  };

  const verifyDevOtp = async (otp: string): Promise<ActionResult> => {
    if (!isDevOtpEnabled || !devOtpEmail) {
      return {
        ok: false,
        error: 'Development OTP login session was not found.',
      };
    }

    const { data, error } = await authService.verifyDevOtp(
      devOtpEmail,
      otp,
    );

    if (error || !data) {
      return {
        ok: false,
        error: error || 'Development OTP verification failed.',
      };
    }

    clearPermissionCache();
    setUser(data.user);
    setAuthenticatorSetup(null);
    setIsTwoFactorPending(false);
    setDevOtpEmail(null);
    setDevOtp(null);

    return { ok: true };
  };

  const verifyCode = async (code: string): Promise<ActionResult> => {
    const { data, error } = await authService.verify2FA(code);

    if (error || !data) {
      return {
        ok: false,
        error: error || 'Verification failed. Please try again.',
      };
    }

    clearPermissionCache();
    setUser(data.user);
    setAuthenticatorSetup(null);
    setIsTwoFactorPending(false);

    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        permissions,
        isSuperAdmin,
        isPermissionsLoading,
        hasPermission,
        refreshPermissions,
        authenticatorSetup,
        isTwoFactorPending,
        devOtpEmail,
        devOtp,
        isDevOtpEnabled,
        login,
        requestDevOtp,
        verifyDevOtp,
        verifyCode,
        logout,
        reloadUser: async () => {
          const { data } = await authService.me();
          if (data) setUser(data);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return ctx;
}
