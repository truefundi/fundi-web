import { EcosystemBanner } from '@/components/landing/EcosystemBanner';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { SiteHeader } from '@/components/landing/SiteHeader';
import { FundiAIChat } from '@/components/landing/FundiAIChat';

export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EcosystemBanner />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <FundiAIChat />
    </>
  );
}
