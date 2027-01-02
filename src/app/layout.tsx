import type { Metadata } from 'next';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'TapFundi',
    template: '%s | TapFundi',
  },
  description:
    'Get verified workers with TapFundi. Discover skilled people, access reliable services, and turn your abilities into opportunities.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/images/hero-ai.jpg" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
