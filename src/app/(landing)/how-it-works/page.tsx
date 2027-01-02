import type { Metadata } from 'next';
import { HowItWorks } from '@/components/landing/HowItWorks';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Learn how TapFundi connects customers with verified workers across 14+ categories and 162+ services in five clear steps.',
};

export default function HowItWorksPage() {
  return <HowItWorks />;
}
