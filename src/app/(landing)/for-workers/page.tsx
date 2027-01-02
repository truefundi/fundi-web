import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'For Workers',
  description:
    'Everything skilled workers, technicians, and service businesses need to get verified and start earning on TapFundi.',
};

const VERIFICATION_REQUIREMENTS = [
  {
    number: '01',
    title: 'Valid identity or business registration',
    description:
      'Provide a valid national ID or passport as an individual worker, or your official business registration details if you operate as a registered company.',
  },
  {
    number: '02',
    title: 'Complete profile and service area',
    description:
      'Add accurate contact information, a clear profile photo, the services you offer across our 14+ categories, your coverage area, pricing and availability.',
  },
  {
    number: '03',
    title: 'Qualifications and credentials',
    description:
      'Upload genuine certificates, trade qualifications, licences, permits or insurance documents for any specialised or regulated service you perform.',
  },
  {
    number: '04',
    title: 'Experience, portfolio and references',
    description:
      'Share examples of past work, customer references or prior job records that demonstrate hands on competence and reliability in your field.',
  },
  {
    number: '05',
    title: 'Active payout details',
    description:
      'Connect a valid mobile money or payment account in your name so your share of visitation fees and settled earnings can be paid out smoothly.',
  },
  {
    number: '06',
    title: 'Standards and ongoing reputation',
    description:
      'Accept the TapFundi Service Provider Agreement and Community Guidelines, keep your documents current, and maintain strong customer ratings with minimal complaints.',
  },
];

const VERIFICATION_STEPS = [
  {
    number: '01',
    title: 'Download the TapFundi app',
    description:
      'Get TapFundi on Google Play or the App Store and create your worker or business account.',
  },
  {
    number: '02',
    title: 'Build your profile and upload documents',
    description:
      'Choose your service categories from 162+ services, set your coverage area, and submit your verification documents.',
  },
  {
    number: '03',
    title: 'Verification review',
    description:
      'Our team reviews your identity, credentials, experience and supporting documents according to your chosen categories.',
  },
  {
    number: '04',
    title: 'Go live and start earning',
    description:
      'Once approved, your profile displays the Verified badge so customers can book you with confidence.',
  },
];

export default function ForWorkersPage() {
  return (
    <div className="relative overflow-x-clip bg-black text-zinc-400">
      {/* Intro */}
      <section className="relative pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
              For Workers · Verification Guide
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
              Turn your skills into steady income on TapFundi.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Whether you work independently or run a service business across
              any of our 14+ categories and 162+ services, getting verified
              helps customers trust your profile and book you faster.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/download"
                className="rounded-full bg-brand-500 px-7 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-400"
              >
                Get the App
              </Link>
              <Link
                href="/provider-agreement"
                className="text-sm text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Read Provider Agreement
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What you need to get verified */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
              Verification Checklist
            </p>
            <h2 className="mt-2.5 text-2xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-3xl">
              What you need to get verified
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VERIFICATION_REQUIREMENTS.map((item) => (
              <div
                key={item.number}
                className="chamfer-card bg-white/[0.12] p-[1px] transition-colors hover:bg-brand-500/40"
              >
                <div className="chamfer-card flex h-full flex-col bg-[#08090c] p-6 sm:p-7">
                  <span className="font-mono text-xs font-medium tracking-[0.18em] text-brand-500">
                    [ {item.number} ]
                  </span>
                  <h3 className="mt-4 text-base font-medium tracking-tight text-zinc-200">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How verification works */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
                Onboarding
              </p>
              <h2 className="mt-2.5 text-2xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-3xl">
                How verification works
              </h2>
              <p className="mt-3 text-sm leading-7 text-zinc-400">
                Everything happens directly inside the TapFundi app so you can
                submit your details once and track your status easily.
              </p>
            </div>

            <ol className="space-y-8 lg:col-span-8">
              {VERIFICATION_STEPS.map((step) => (
                <li key={step.number} className="flex items-start gap-4">
                  <span className="mt-0.5 shrink-0 whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] text-brand-500">
                    [ {step.number} ]
                  </span>
                  <div>
                    <h3 className="text-base font-medium tracking-tight text-zinc-200">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-7 text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Verified vs Unvetted note + CTA */}
      <section className="pb-24 pt-8 sm:pt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
              Status Labels
            </p>
            <h2 className="text-xl font-medium tracking-[-0.015em] text-zinc-200 sm:text-2xl">
              About Verified and Unvetted labels
            </h2>
            <p className="text-sm leading-7 text-zinc-400">
              A Verified or Vetted label confirms that TapFundi completed the
              specified checks on your profile at the time of review. Providers
              who have not yet completed those checks may appear as Unvetted.
              Keeping your licences, insurance, contact information and customer
              ratings up to date helps keep your Verified status active.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-zinc-500">
              <Link
                href="/provider-agreement"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Service Provider Agreement
              </Link>
              <Link
                href="/community-guidelines"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Community Guidelines
              </Link>
              <Link
                href="/booking-payment-policy"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Booking, Fees and Payment Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
