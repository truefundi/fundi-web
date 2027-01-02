import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Service Provider and Technician Agreement',
  description:
    'Terms for individual technicians, skilled workers, and businesses offering services on TapFundi.',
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
    id: 'parties-and-role',
    number: '01',
    title: 'Parties and platform role',
    paragraphs: [
      'This Agreement is between the individual or business registering as a Service Provider (“Provider” or “Technician”) and TRAVELIS Rwanda Ltd, operator of TapFundi. TapFundi connects the public with providers of skilled labour, technical work, repairs, maintenance and online services, including plumbers, mechanics, electricians and other skilled workers.',
      'Providers are ordinarily independent service providers, not employees, agents or partners of TapFundi. The Provider controls the method of work subject to the agreed scope, safety requirements, professional standards and applicable law.',
    ],
  },
  {
    id: 'registration-and-profile',
    number: '02',
    title: 'Registration and profile accuracy',
    bullets: [
      'Provide accurate identity, business, contact, service category, service area, experience, pricing and availability information.',
      'Upload only genuine qualifications, licences, insurance evidence, references and portfolio content that you are entitled to share.',
      'Keep details current and notify TapFundi of expired licences, insurance or other material changes.',
      'Offer only services you are competent and legally authorised to perform.',
      'Do not claim a vetted or verified status unless TapFundi has assigned that status and it remains active.',
    ],
  },
  {
    id: 'vetting-and-status',
    number: '03',
    title: 'Vetting and status labels',
    paragraphs: [
      'TapFundi may offer verification checks by service category covering identity, qualifications, licences, insurance, experience or references, as permitted by law. The platform describes the checks completed and any expiry or renewal rules.',
      'Vetted or Verified means only that the checks specified by TapFundi were completed at the relevant time. It is not a guarantee of future conduct, safety, competence or workmanship. Unvetted or Not Verified means the specified checks have not been completed; it is not by itself a finding of wrongdoing. Providers consent to reasonable verification of submitted information and lawful display of their status.',
    ],
  },
  {
    id: 'accepting-and-performing',
    number: '04',
    title: 'Accepting and performing bookings',
    paragraphs: [
      'Respond promptly and honestly to requests. Before accepting a booking, clarify the job scope, schedule, location or online method, estimate, materials or parts, visitation arrangements and relevant limitations.',
      'Attend at the agreed time, notify the Customer promptly of delays, perform work with reasonable care and skill, obtain consent before materially expanding work or price, and provide required receipts, invoices, warranty details or completion notes.',
      'The Provider is responsible for its business registrations, taxes, licences, permits, insurance, tools, assistants and legal obligations. The Provider must comply with applicable safety and professional standards.',
    ],
  },
  {
    id: 'booking-fee-commission-payout',
    number: '05',
    title: 'Booking fee, commission and payout',
    paragraphs: [
      'The Customer may pay a booking or visitation fee through TapFundi. It may vary by service category or other disclosed factors. TapFundi’s commission is a disclosed fraction of that fee. Where platform checkout is used, TRAVELIS Rwanda Ltd or its authorised payment partner may hold the fee pending completion and required checks, then pay the Provider the remaining balance after the disclosed commission and other expressly agreed lawful deductions.',
      'The booking fee is separate from the underlying job price unless checkout states otherwise. If the Customer pays the job price directly to the Provider, the Provider must handle that payment and any required receipt. TapFundi does not guarantee payment of direct amounts that it did not receive or control.',
      'Commission rates, payout method, settlement timing, processing charges, minimum payout and treatment of reversals are set out in the commercial schedule or displayed terms before the Provider accepts paid bookings. TapFundi may pause settlement of funds it controls during a legitimate dispute or fraud investigation, subject to law and provider rules.',
    ],
  },
  {
    id: 'cancellations-and-disputes',
    number: '06',
    title: 'Cancellations and disputes',
    paragraphs: [
      'Notify the Customer and TapFundi promptly if you cannot attend, must reschedule or cannot complete the job. Unjustified missed appointments or repeated cancellations may lead to reduced visibility, suspension or removal.',
      'Cooperate with refund obligations under the Booking, Fees and Payment Policy. Do not pressure a Customer to waive a lawful refund. If work is incomplete or disputed, communicate in good faith and provide reasonable evidence. TapFundi may facilitate communication but is not a court or technical assessor.',
    ],
  },
  {
    id: 'conduct-safety-privacy',
    number: '07',
    title: 'Customer conduct, safety and privacy',
    bullets: [
      'Treat Customers respectfully and do not harass, threaten, exploit or unlawfully discriminate.',
      'Use Customer contact information only for the booked service and legitimate related communication.',
      'Do not record people or private premises without appropriate permission, except as permitted by law and reasonably necessary for the job.',
      'Use appropriate protective equipment and stop work where a serious safety risk arises.',
      'Do not request passwords, payment PINs or unnecessary sensitive personal information.',
    ],
  },
  {
    id: 'reviews-complaints-promotion',
    number: '08',
    title: 'Reviews, complaints and paid promotion',
    paragraphs: [
      'Do not manipulate ratings, submit fake reviews, threaten Customers over feedback or offer improper incentives for positive reviews. Cooperate with reasonable safety, quality, fraud and payment investigations.',
      'Optional subscriptions, paid profile promotion, priority placement or other Provider services apply only under separate terms that disclose price and conditions. No extra fee is implied unless clearly agreed.',
    ],
  },
  {
    id: 'suspension-liability-termination',
    number: '09',
    title: 'Suspension, liability and termination',
    paragraphs: [
      'TapFundi may restrict bookings, hide a profile, suspend a vetting label or terminate access for fraud, unsafe practice, expired credentials, serious complaints, breach or legal reasons. Where practicable, TapFundi explains the reason and provides a way to challenge an error.',
      'To the extent permitted by law, the Provider is responsible for losses legally attributable to the Provider’s negligence, unlawful conduct, misrepresentation, breach or infringement of rights. Nothing excludes liability that cannot legally be excluded. On termination, resolve accepted bookings and stop claiming active TapFundi verification.',
    ],
  },
  {
    id: 'visitation-and-payment-flow',
    number: '10',
    title: 'Visitation fee and customer payment flow',
    paragraphs: [
      'The Customer pays the published visitation fee when booking. The visitation fee includes a booking fee portion payable to TapFundi or its operator, and this portion is shown clearly on the Customer’s bill or receipt. After the job is completed, the Customer pays the Provider the agreed final service price minus the visitation fee already paid. Providers must not charge the Customer again for the same visitation amount.',
      'The booking fee portion is not refundable to the extent permitted by applicable law. The visitation fee generally covers the Provider’s travel, attendance, reserved time and related costs. If the Provider does not visit the site, the visitation fee is refundable less the disclosed booking fee portion, subject to applicable law. If the Customer agrees to a replacement Provider, the Customer pays no additional booking fee for the replacement and the existing visitation fee may be transferred to that Provider.',
      'The Provider must supply accurate completion information and any documentation reasonably required for payout or dispute review. Applicable visitation fee amounts, commission rates, payout methods, required completion checks, insurance or licensing requirements, cancellation windows and expected settlement timelines are published in the TapFundi app, website or commercial schedule before the Provider accepts paid bookings.',
    ],
  },
  {
    id: 'vetting-and-reputation',
    number: '11',
    title: 'Vetting and reputation factors',
    paragraphs: [
      'Vetting and profile status may be based on qualifications, credentials, successful jobs completed, customer ratings, the number and seriousness of complaints, the reputation of the individual or company, and experience with TapFundi. Supporting documents may be requested where necessary. Providers must promptly notify TapFundi of material changes to qualifications, licences, insurance, ownership or business status.',
    ],
  },
  {
    id: 'data-governing-law',
    number: '12',
    title: 'Data, governing law and acceptance',
    paragraphs: [
      'The Provider must comply with the TapFundi Privacy Policy and use Customer data only for the booking and lawful related purposes. Data retention is limited to a maximum of five (5) years, subject to applicable law.',
      'Governing law is the applicable law of the Republic of Rwanda, subject to any mandatory legal protections that apply. Rules for specific services may be updated and communicated on the TapFundi website or app. For support, contact tapfundi@gmail.com. By registering and accepting electronically, the Provider agrees to this Agreement and the fee schedule shown before paid bookings.',
    ],
  },
];

export default function ProviderAgreementPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Service Provider and Technician Agreement
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Terms for individual technicians, skilled workers and businesses
            offering services on TapFundi.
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
              href="/community-guidelines"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Community Guidelines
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
