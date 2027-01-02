import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'TapFundi Privacy Policy explaining how we handle information for service discovery, bookings, vetting, chat, and settlement.',
};

interface PrivacySection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    id: 'who-we-are',
    number: '01',
    title: 'Who we are and scope',
    paragraphs: [
      'TapFundi connects the public with individual technicians and business service providers for skilled labour, technical work, repairs, maintenance and online services. TapFundi is operated by TRAVELIS Rwanda Ltd. This Policy covers the website, app, profiles, bookings, chat, vetting, support and payment administration.',
    ],
  },
  {
    id: 'information-we-collect',
    number: '02',
    title: 'Information we may collect',
    bullets: [
      'Account details such as name, username, email, telephone number, profile image, security information, payment information and accounts.',
      'Customer requests, job descriptions, appointment details, service address or online service details, messages, estimates, complaints and ratings.',
      'Provider business details, service categories, coverage area, experience, qualifications, licences, insurance, payment services account details, mobile money account details, references and vetting results.',
      'Booking fee and settlement records, transaction references, payment status, refunds, disputes and payout information. Payment credentials are generally handled by authorised payment providers.',
      'Chat content, support tickets, photos, documents and reviews submitted by users.',
      'Device, browser, IP, log, usage, security and approximate location information.',
      'Information from identity, qualification, licence, insurance, reference, payment or fraud prevention partners where lawful and necessary.',
    ],
  },
  {
    id: 'how-we-use-information',
    number: '03',
    title: 'How we use information',
    bullets: [
      'Create accounts, maintain profiles and secure the platform.',
      'Match Customers with relevant Providers and enable bookings, messaging and scheduling.',
      'Calculate, collect, hold, reconcile and settle booking fees, commissions and refunds under applicable payment arrangements.',
      'Carry out or display vetting checks and distinguish vetted from unvetted Providers.',
      'Provide support, investigate complaints, disputes, fraud and safety issues, and enforce platform rules.',
      'Improve features, measure usage, prevent abuse, send service notices and, where permitted, marketing communications.',
      'Meet legal, tax, accounting, regulatory and recordkeeping obligations.',
      'Collect fees and payments.',
    ],
  },
  {
    id: 'legal-grounds',
    number: '04',
    title: 'Legal grounds and user rights',
    paragraphs: [
      'Depending on jurisdiction, processing may be based on contract, legitimate interests such as safety and fraud prevention, consent, legal obligations or another lawful basis. Where consent is required, users may withdraw it. Depending on local law, users may request access, correction, deletion, restriction, portability or object to certain processing, subject to exceptions.',
    ],
  },
  {
    id: 'sharing-information',
    number: '05',
    title: 'Sharing information',
    paragraphs: [
      'We may share relevant details with the other party to a booking; payment processors, banks and mobile money providers; identity or qualification check providers; hosting, communications, support, analytics and security vendors; professional advisers; regulators, courts or law enforcement where required or permitted; and a successor in a business transfer with appropriate safeguards.',
    ],
  },
  {
    id: 'chat-vetting-safety',
    number: '06',
    title: 'Chat, vetting and safety',
    paragraphs: [
      'Authorised personnel or systems may review messages when reasonably necessary for support, safety, fraud prevention, dispute handling or legal compliance. A Vetted/Verified label means only that stated checks were completed at the relevant time. Unvetted means the specified checks have not been completed; neither status guarantees future conduct or workmanship.',
    ],
  },
  {
    id: 'retention-and-security',
    number: '07',
    title: 'Retention, security and international transfers',
    paragraphs: [
      'Information is retained for as long as reasonably needed for accounts, bookings, payments, disputes, safety, tax/accounting and legal obligations, up to a maximum of five (5) years, subject to applicable law.',
      'We use appropriate safeguards, but no online system can be guaranteed completely secure. Information may be processed in other countries; appropriate safeguards will be used where required.',
    ],
  },
  {
    id: 'your-rights-and-choices',
    number: '08',
    title: 'Your rights and choices',
    paragraphs: [
      'Subject to applicable law and any lawful exceptions, you may have rights to request access to your personal data, correction, deletion, restriction, objection, portability, withdrawal of consent, or information about processing. You may also manage profile visibility, location permissions, marketing preferences, blocks and reports in available settings. We may need to verify your identity before fulfilling a request.',
      'Applicable privacy requirements may include Rwanda Law No. 058/2021 relating to personal data and privacy and the GDPR where applicable.',
      'Submit privacy requests to tapfundi@gmail.com. You may also have the right to complain to the relevant data protection authority.',
    ],
  },
  {
    id: 'children-cookies-marketing',
    number: '09',
    title: 'Children, cookies and marketing',
    paragraphs: [
      'TapFundi is not intended for people who cannot legally use the service. Contact tapfundi@gmail.com about information collected from a person who is not eligible to use the platform. Cookies and similar technologies are described in the Cookies Policy. Marketing preferences may be changed using the controls provided, subject to service and legal notices.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Information handling for service discovery, bookings, vetting, chat
            and settlement on TapFundi.
          </p>
        </header>

        <div className="space-y-10 pt-2">
          {PRIVACY_SECTIONS.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-24"
            >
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

          <div className="space-y-3 pt-4 text-xs text-zinc-500">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <span>Related policies:</span>
              <Link
                href="/terms"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Terms and Conditions
              </Link>
              <Link
                href="/cookies-policy"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Cookies Policy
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
                href="/community-guidelines"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Community Guidelines
              </Link>
              <Link
                href="/provider-agreement"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Provider Agreement
              </Link>
            </div>
            <p>
              Questions about privacy?{' '}
              <Link
                href="/contact"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Contact our team
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
