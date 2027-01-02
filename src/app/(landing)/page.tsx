import type { Metadata } from 'next';
import { CustomerBenefits } from '@/components/landing/Benefits';
import { Hero } from '@/components/landing/Hero';
import { HeroPhoto } from '@/components/landing/HeroPhoto';

export const metadata: Metadata = {
  title: {
    absolute: 'TapFundi',
  },
};

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden bg-black">
      <HeroPhoto />
      <Hero />
      <CustomerBenefits />
    </div>
  );
}
