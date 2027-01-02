import type { Metadata } from 'next';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: {
    default: 'TapFundi',
    template: '%s | TapFundi',
  },
  description:
    'Get verified workers with TapFundi. Discover skilled people, access reliable services, and turn your abilities into opportunities.',
};

// The admin sidebar and top bar (AppShell) are added in src/app/admin/layout.tsx,
// so the public landing page is not wrapped in them.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/images/hero-ai.jpg" />
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <AuthProvider>{children}</AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
