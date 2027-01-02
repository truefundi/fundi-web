import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Cancellation and Refund Policy',
  description:
    'How TapFundi handles booking cancellations, provider nonattendance, replacement providers, and refunds.',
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
    id: 'overview',
    number: '01',
    title: 'Overview and scope',
    paragraphs: [
      'This Cancellation and Refund Policy explains how booking cancellations, provider nonattendance, replacement bookings and refunds work on TapFundi, operated by TRAVELIS Rwanda Ltd. It should be read together with our Terms and Conditions and our Booking, Fees and Payment Policy.',
      'The applicable visitation fee, booking fee portion, cancellation window and refund terms are always shown to the Customer before confirming payment.',
    ],
  },
  {
    id: 'visitation-and-booking-fees',
    number: '02',
    title: 'Visitation fee and booking fee portion',
    paragraphs: [
      'When placing a booking, the Customer pays the visitation fee. The bill or receipt clearly shows the total visitation fee and identifies the booking fee portion included within it.',
      'The booking fee portion covers platform connection and administration and is not refundable to the extent permitted by applicable law. The visitation fee generally covers the service provider’s travel, attendance, reserved time and related site visit costs, and is not refundable except as set out in this Policy or where applicable law requires a refund.',
    ],
  },
  {
    id: 'customer-cancellations',
    number: '03',
    title: 'Customer cancellations and site access',
    paragraphs: [
      'Customers may cancel a booking through the TapFundi app or by contacting support before the provider travels to the site. Any applicable cancellation window and fee outcome are disclosed before the booking is confirmed.',
      'If a Customer cancels late, fails to provide agreed access to the premises, or is unavailable at the agreed appointment time after the provider has travelled or reserved time, the visitation fee may be retained where those terms were disclosed in advance and applicable law allows it.',
      'If the service provider attends the site as agreed but the Customer decides not to proceed with the job, the visitation fee is generally retained to cover attendance and related costs, subject to applicable law and any terms disclosed before booking.',
    ],
  },
  {
    id: 'provider-nonattendance',
    number: '04',
    title: 'When a provider does not attend',
    paragraphs: [
      'If the assigned Technician or service provider cancels or fails to visit the site as agreed, the Customer has two clear choices:',
    ],
    bullets: [
      'Accept a replacement provider: TapFundi will connect you with another available provider at no additional booking fee, and the visitation fee you already paid may be transferred to the replacement provider.',
      'Request a refund: If you choose not to proceed with a replacement provider, you are entitled to a refund of the visitation fee less the disclosed booking fee portion, subject to applicable law.',
    ],
  },
  {
    id: 'direct-payments-and-job-disputes',
    number: '05',
    title: 'Direct payments and underlying job disputes',
    paragraphs: [
      'When a job is completed, the Customer pays the service provider the final agreed service price minus the visitation fee already paid, so the Customer is never charged twice for the visitation amount.',
      'Where a Customer pays a Technician directly for labour, parts or materials outside TapFundi checkout, TapFundi does not receive or control those funds and cannot reverse or refund them. The Technician remains responsible for receipts, warranties and any legal refund or service obligations. TapFundi may help facilitate communication where practical.',
    ],
  },
  {
    id: 'how-refunds-are-processed',
    number: '06',
    title: 'How refunds are requested and processed',
    paragraphs: [
      'To request a refund or report a cancellation issue, contact tapfundi@gmail.com promptly with your booking reference, date, payment reference, amount and a brief summary of what happened. Do not include full payment card numbers, passwords or PINs.',
      'Approved refunds are generally returned to the original payment method where practicable. Processing times depend on banks, mobile money operators and payment networks. Any transfer, deduction or refund is clearly shown in your booking record and receipt. Nothing in this Policy removes mandatory consumer rights under applicable law.',
    ],
  },
  {
    id: 'governing-law',
    number: '07',
    title: 'Updates, retention and governing law',
    paragraphs: [
      'Rules for specific services and cancellation windows may be updated from time to time and are communicated on the TapFundi website or app. The version applicable to a booking is available to the Customer before payment.',
      'Governing law is the applicable law of the Republic of Rwanda, subject to mandatory legal protections. Data retention is limited to a maximum of five (5) years, subject to applicable law.',
    ],
  },
];

export default function CancellationRefundPolicyPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Cancellation and Refund Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Clear rules on booking cancellations, provider nonattendance,
            replacement providers and refunds on TapFundi.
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
