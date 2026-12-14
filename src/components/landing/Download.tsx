import { SectionHeading } from './SectionHeading';
import { StoreButton } from './StoreButton';

// Placeholder until the app is published: replace with official store badges and links.
export function Download() {
  return (
    <section id="download" className="scroll-mt-16 bg-gradient-to-b from-white to-brand-50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Get the Fundi app"
          description="One app for customers and technicians. Request a repair in minutes, or sign up to receive jobs near you."
        />

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <StoreButton store="app-store" className="w-56" />
          <StoreButton store="google-play" className="w-56" />
        </div>
      </div>
    </section>
  );
}
