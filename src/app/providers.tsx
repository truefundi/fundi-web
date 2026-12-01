'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/Toast';
import { CommissionSettingsProvider } from '@/context/CommissionSettingsContext';
import { LandingAdsProvider } from '@/context/LandingAdsContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ApiError } from '@/lib/api/client';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error) =>
              !(error instanceof ApiError && error.statusCode >= 400 && error.statusCode < 500) &&
              failureCount < 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <CommissionSettingsProvider>
        <LandingAdsProvider>
          <ThemeProvider>
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </LandingAdsProvider>
      </CommissionSettingsProvider>
    </QueryClientProvider>
  );
}
