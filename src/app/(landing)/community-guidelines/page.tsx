import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Community Guidelines',
  description:
    'TapFundi Community Guidelines covering standards for customers, technicians, profiles, bookings, chat, and reviews.',
};

interface PolicySection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

const SECTIONS: PolicySection[] = [
  {
    id: 'purpose-and-scope',
    number: '01',
    title: 'Purpose and scope',
    paragraphs: [
      'TapFundi aims to help the public find skilled labour and help individuals and businesses offer services safely and reliably. These Guidelines apply to profiles, service listings, bookings, chat, reviews and support interactions across TapFundi.',
    ],
  },
  {
    id: 'honest-profiles-and-safe-services',
    number: '02',
    title: 'Honest profiles and safe services',
    bullets: [
      'Use an accurate personal or registered business identity.',
      'Do not misrepresent qualifications, licences, insurance, experience, prices, availability or vetting status.',
      'Offer only services you are competent and legally permitted to perform.',
      'Do not promote unlawful work, fraudulent repairs, stolen parts, unsafe shortcuts or services requiring a licence you do not hold.',
      'Follow applicable safety rules, professional standards, permits and licensing requirements.',
    ],
  },
  {
    id: 'respect-and-privacy',
    number: '03',
    title: 'Respect and privacy',
    bullets: [
      'No threats, harassment, stalking, intimidation, sexual harassment, hate speech or unlawful discrimination.',
      'No coercion, exploitation, extortion, retaliation or pressure to accept unagreed work or charges.',
      'Use customer contact details only for the booking and lawful related purposes.',
      'Do not disclose addresses, private messages, identity documents or images without lawful authority.',
      'Do not record people or private premises without appropriate permission, except as permitted by law.',
    ],
  },
  {
    id: 'booking-fees-and-reviews',
    number: '04',
    title: 'Booking, fees and reviews',
    bullets: [
      'Agree on scope, estimate, appointment, visitation arrangements and extra charges before work starts. Obtain consent before materially changing the scope or price.',
      'Do not fake completion or payment, manipulate settlement, evade a disclosed booking fee or ask users for payment PINs or passwords.',
      'Reviews must reflect genuine experience. Fake reviews, bought ratings, threats over reviews and improper incentives are prohibited.',
    ],
  },
  {
    id: 'reporting-and-enforcement',
    number: '05',
    title: 'Reporting and enforcement',
    paragraphs: [
      'Report suspected fraud, unsafe work, impersonation, fake credentials, harassment or payment issues by emailing tapfundi@gmail.com or through our contact page. TapFundi may warn users, remove content, restrict bookings or messaging, suspend a vetting label, pause settlement of funds it controls where lawful, or suspend or terminate accounts. Urgent cases may require immediate action.',
      'Users may request a review of a moderation decision by contacting tapfundi@gmail.com. TapFundi may report suspected unlawful activity to authorities where required or permitted by law.',
      'Governing law is the applicable law of the Republic of Rwanda, subject to mandatory legal protections. Data retention is limited to a maximum of five (5) years, subject to applicable law, and rules for specific services may be updated and communicated on the TapFundi website or app.',
    ],
  },
];

export default function CommunityGuidelinesPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Community Guidelines
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Standards for customers, technicians, profiles, bookings, chat and
            reviews on TapFundi.
          </p>
        </header>

        <div className="space-y-10 pt-2">
          {SECTIONS.map((section) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <div className="flex items-baseline gap-3">
                <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] text-brand-500">
                  [ {section.number} ]
                </span>
                <h2 className="text-lg font-medium tracking-[-0.015em] text-zinc-200 sm:text-xl">
                  {section.title}
                </h2>
              </div>

              {section.paragraphs && (
                <div className="mt-4 space-y-4 text-sm leading-7 text-zinc-400">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              )}

              {section.bullets && (
                <ul className="mt-4 space-y-3 text-sm leading-7 text-zinc-400">
                  {section.bullets.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}

          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-4 text-xs text-zinc-500">
            <span>Related policies:</span>
            <Link
              href="/terms"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Terms and Conditions
            </Link>
            <Link
              href="/booking-payment-policy"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Booking, Fees and Payment Policy
            </Link>
            <Link
              href="/cancellation-refund-policy"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Cancellation and Refund Policy
            </Link>
            <Link
              href="/privacy"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
