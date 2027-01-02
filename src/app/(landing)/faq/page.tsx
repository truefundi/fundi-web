import type { Metadata } from 'next';
import { Faq } from '@/components/landing/Faq';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Frequently asked questions about booking verified workers, visitation fees, payments, and working on TapFundi.',
};

export default function FaqPage() {
  return <Faq />;
}
