import { FeatureGrid } from './FeatureGrid';
import { SectionHeading } from './SectionHeading';
import { customerBenefits } from './content';

export function CustomerBenefits() {
  return (
    <section
      id="customers"
      className="relative z-10 scroll-mt-16 pb-16 pt-8 text-zinc-400 sm:pb-20 sm:pt-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading dark title="Why Choose TapFundi?" />
        <div className="mt-8 sm:mt-10">
          <FeatureGrid features={customerBenefits} dark />
        </div>
      </div>
    </section>
  );
}
