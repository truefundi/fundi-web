import type { Metadata } from 'next';
import { AppDownloadSection } from '@/components/landing/AppDownloadSection';

export const metadata: Metadata = {
  title: 'Get the App',
  description:
    'Download TapFundi on Google Play or the App Store to find trusted service providers and manage all your service requests in one app.',
};

export default function DownloadPage() {
  return <AppDownloadSection asPage />;
}
