import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description:
    'TapFundi Terms and Conditions covering rules for customers, technicians, service providers, bookings, chat, and payments.',
};

interface TermsSection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

const TERMS_SECTIONS: TermsSection[] = [
  {
    id: 'about-tapfundi',
    number: '01',
    title: 'About TapFundi',
    paragraphs: [
      'TapFundi is a digital marketplace intended to connect members of the public (“Customers”) with individuals and businesses offering skilled labour, technical work, repairs, maintenance and other lawful services (“Service Providers” or “Technicians”). Services may include plumbing, mechanics, electrical work, construction, appliance repair, installation, maintenance and online skilled services.',
      'TapFundi is operated by TRAVELIS Rwanda Ltd. Unless a separate written agreement expressly says otherwise, TapFundi is a connection, listing, booking and payment administration platform; it does not itself perform the technical work, employ the Technician or guarantee the result.',
    ],
  },
  {
    id: 'acceptance-and-eligibility',
    number: '02',
    title: 'Acceptance and eligibility',
    paragraphs: [
      'By creating an account, browsing, requesting a service, messaging a user or accepting a booking, you agree to these Terms and the applicable Privacy Policy, Booking, Fees and Payment Policy, Cancellation and Refund Policy and Community Guidelines. Users must provide accurate information and meet the legal age and capacity requirements applicable to them. A person acting for a business confirms authority to do so.',
    ],
  },
  {
    id: 'marketplace-role',
    number: '03',
    title: 'Marketplace role and independent providers',
    paragraphs: [
      'Providers may register as individuals or businesses. They are ordinarily independent service providers, not employees, agents or partners of TapFundi merely because they use the platform. Customers and Providers are responsible for agreeing the scope of work, job price, parts, schedule, site access, warranties and other job conditions.',
      'TapFundi may provide profiles, matching, chat, booking tools, verification labels, support and payment administration. Unless expressly agreed otherwise, TapFundi is not a party to the underlying service contract and does not supervise the technical method of work.',
    ],
  },
  {
    id: 'accounts-and-conduct',
    number: '04',
    title: 'Accounts and conduct',
    bullets: [
      'Keep account credentials secure and report suspected unauthorised access.',
      'Provide accurate identity, contact, service, qualification, price and availability information.',
      'Use TapFundi lawfully and respectfully; do not impersonate, harass, scam, threaten or unlawfully discriminate against users.',
      'Do not fake reviews, qualifications, job completion or payment status, or misuse another person’s personal information.',
      'Do not bypass a disclosed platform booking fee process where the applicable booking terms require it.',
    ],
  },
  {
    id: 'booking-and-service',
    number: '05',
    title: 'Booking and service arrangements',
    paragraphs: [
      'Customers may request or book a service and use TapFundi chat to discuss the job. A booking is confirmed when the platform indicates confirmation or the parties clearly agree through the platform. Before confirming, parties should agree on the scope, time, location or online method, estimated job price, parts/materials, visitation arrangements and likely additional charges.',
      'Providers must not materially increase the agreed price or expand the work without Customer approval, except where urgent action is reasonably necessary to prevent harm and lawful. Providers must perform work with reasonable care and skill and comply with applicable safety, licensing and professional requirements.',
    ],
  },
  {
    id: 'booking-fee-and-funds',
    number: '06',
    title: 'Booking/visitation fee, commission and funds',
    paragraphs: [
      'TapFundi may charge a booking or visitation fee. The amount may differ by service category, location, booking type or other disclosed factors. The amount and refund conditions must be shown before the Customer commits to payment.',
      'The booking/visitation fee is distinct from the price of the underlying job unless checkout expressly says otherwise. TapFundi’s commission is a disclosed portion of the booking/visitation fee. Where TapFundi checkout is used, TRAVELIS or its authorised payment partner may hold the fee pending completion and required checks, then pay the Technician the remaining balance after deducting the disclosed commission and any other expressly agreed, lawful charges.',
      'The Customer and Technician may separately arrange payment of the underlying job price directly to the Technician. Unless checkout expressly states otherwise, TapFundi does not collect the full job price and cannot reverse or refund money it did not receive or control. Payment holding, safeguarding, settlement and provider arrangements must comply with applicable law and be described in the relevant checkout/payment terms.',
      'A fee described as not refundable remains not refundable only to the extent permitted by law and subject to the exceptions in the Booking and Payment Policy. Nothing here removes mandatory consumer rights.',
    ],
  },
  {
    id: 'vetted-and-unvetted',
    number: '07',
    title: 'Vetted and unvetted Providers',
    paragraphs: [
      'TapFundi may label Providers “Vetted” or “Verified” after specified checks. The platform should explain what checks were completed and their date or expiry where appropriate. A label is not a guarantee of future conduct, competence, safety or workmanship.',
      'Providers who have not completed the applicable checks may be labelled “Unvetted” or “Not Verified”. This means the stated checks have not been completed; it is not itself a finding of wrongdoing. Customers should independently confirm any licence, qualification or insurance required for a job.',
    ],
  },
  {
    id: 'chat-and-communications',
    number: '08',
    title: 'Chat and communications',
    paragraphs: [
      'Chat is provided to coordinate services, bookings and related support. Messages may be stored or reviewed by authorised systems/personnel for support, safety, dispute resolution, fraud prevention and legal compliance as described in the Privacy Policy. Do not send passwords, payment PINs or full payment card details through chat.',
    ],
  },
  {
    id: 'fees-taxes-obligations',
    number: '09',
    title: 'Fees, taxes and Provider obligations',
    paragraphs: [
      'Commission rates, booking fees by category, payment processing charges, settlement timing, payout methods and any taxes must be disclosed in the platform or a separate commercial schedule. Providers are responsible for their own business registrations, taxes, invoices, licences, permits, insurance and statutory obligations unless law or a separate agreement says otherwise.',
    ],
  },
  {
    id: 'content-reviews-complaints',
    number: '10',
    title: 'Content, reviews and complaints',
    paragraphs: [
      'Users must ensure profiles, reviews and content are truthful, lawful and not misleading. Users retain ownership of content they submit but grant TapFundi a nonexclusive licence to host, display, format and distribute it as reasonably necessary to operate and promote the platform, subject to the Privacy Policy and law.',
      'Users should first communicate through TapFundi where practical and preserve booking confirmations, estimates, chat, receipts and completion evidence. TapFundi may facilitate communication but does not guarantee resolution or act as a court or technical assessor.',
    ],
  },
  {
    id: 'suspension-and-liability',
    number: '11',
    title: 'Suspension and liability',
    paragraphs: [
      'TapFundi may restrict content, bookings or accounts for safety, fraud, legal compliance, platform maintenance or breach of these Terms. Where practicable, notice and a way to challenge errors will be provided; urgent cases may require immediate action.',
      'TapFundi does not guarantee provider availability or a particular outcome. Nothing in these Terms excludes liability for fraud, wilful misconduct, death or personal injury caused by negligence, or any liability that cannot lawfully be excluded. Other limitations apply only to the extent permitted by law.',
    ],
  },
  {
    id: 'visitation-fee-and-replacement',
    number: '12',
    title: 'Visitation fee, final service payment and replacement provider',
    paragraphs: [
      'The visitation fee schedule is published by service category and may be updated from time to time. The applicable amount must be shown before booking. The Customer pays the visitation fee when booking. The bill/receipt must show the total visitation fee and clearly identify the booking fee portion included in it.',
      'After the job is completed, the Customer pays the service provider the agreed final service price less the visitation fee already paid, including the booking fee portion included in that fee. The platform must present the calculation clearly so the Customer is not charged twice for the visitation fee.',
      'The booking fee portion is not refundable to the extent permitted by applicable law. The visitation fee generally covers the service provider’s travel, attendance, reserved time and related costs and is not refundable except where this policy says otherwise or applicable law requires a refund. If the provider does not visit the site, the visitation fee is refundable less the disclosed booking fee portion, subject to applicable law. If the Customer accepts a replacement provider, no additional booking fee is charged and the visitation fee already paid may be transferred to the replacement provider.',
      'Payment partners may be any payment service provider operating in the relevant jurisdiction that has a contract with TapFundi or its operator to handle payments between Customers, TapFundi/the operator and independent service providers. The applicable provider, payment flow, fees and payout timing must be disclosed.',
      'Rules for specific services may be updated and will be communicated on the TapFundi website or app when updated. The version applicable to a booking will be available to the Customer before payment.',
    ],
  },
  {
    id: 'privacy-governing-law',
    number: '13',
    title: 'Privacy, governing law and contact',
    paragraphs: [
      'Personal information is handled under the TapFundi Privacy Policy. Data retention is limited to a maximum of five (5) years, subject to applicable law.',
      'Governing law: the applicable laws of the Republic of Rwanda, subject to any mandatory legal protections that apply. Rules for specific services may be updated and communicated on the TapFundi website or app.',
    ],
  },
];

export default function TermsPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Terms and Conditions
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Rules for customers, technicians, service providers, bookings, chat
            and payments on TapFundi.
          </p>
        </header>

        <div className="space-y-10 pt-2">
          {TERMS_SECTIONS.map((section) => (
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
                href="/privacy"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Privacy Policy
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
                href="/cookies-policy"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Cookies Policy
              </Link>
              <Link
                href="/provider-agreement"
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Provider Agreement
              </Link>
            </div>
            <p>
              Have a question about these Terms?{' '}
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
