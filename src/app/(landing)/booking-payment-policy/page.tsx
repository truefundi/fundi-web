import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Booking, Fees and Payment Policy',
  description:
    'How TapFundi handles booking fees, visitation fees, commission, settlement, completion confirmation, and payment disputes.',
};

interface PolicySection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
}

const SECTIONS: PolicySection[] = [
  {
    id: 'fee-model',
    number: '01',
    title: 'Fee model',
    paragraphs: [
      'TapFundi may charge a Customer a booking or visitation fee for connecting the Customer with a Technician and administering a booking. The fee is separate from the underlying job price unless checkout says otherwise. The fee may vary by service category, location, urgency, booking type or other disclosed factors, and the applicable amount and terms are shown before payment.',
    ],
  },
  {
    id: 'commission-and-holding',
    number: '02',
    title: 'Commission and holding',
    paragraphs: [
      'TapFundi’s commission is a disclosed fraction of the booking or visitation fee. Where TapFundi checkout is used, TRAVELIS Rwanda Ltd or an authorised payment partner may hold the fee pending completion and applicable checks. Once the job is marked complete and any required confirmation or dispute checks are satisfied, the disclosed commission and other expressly agreed lawful charges are deducted, and the remaining balance is paid to the Technician.',
      'The payment provider, holding arrangement, safeguarding approach, payout method, settlement timeline and deductions are clearly disclosed and comply with applicable law. If the job price is paid directly to the Technician, TapFundi does not automatically collect or control that amount.',
    ],
  },
  {
    id: 'completion-confirmation',
    number: '03',
    title: 'Completion confirmation',
    paragraphs: [
      'The Technician should mark the job complete and the Customer should confirm completion where that feature exists. Evidence may include chat confirmation, job notes or photographs, subject to privacy and safety rules. If completion is disputed, report it promptly and provide relevant records.',
      'TapFundi may pause settlement of funds it controls while reviewing a complaint, fraud concern or payment error to the extent permitted by law and payment provider rules. TapFundi is not a formal adjudicator of complex technical or legal disputes.',
    ],
  },
  {
    id: 'cancellation-and-fees',
    number: '04',
    title: 'Cancellation and visitation fees',
    paragraphs: [
      'The Customer pays the visitation fee at the time of booking. The displayed visitation fee includes TapFundi’s booking fee portion, which is itemised or clearly identified on the bill or receipt as part of the total visitation fee. The booking fee portion is not refundable to the extent permitted by applicable law. The visitation fee is also generally not refundable because it covers the service provider’s travel, attendance, time reservation and other costs associated with attending the site.',
      'If the Technician or service provider does not visit the site, the Customer is entitled to a refund of the visitation fee less the disclosed booking fee portion, subject to applicable law. Where the Customer agrees to be connected to another Technician, TapFundi does not charge an additional booking fee for that replacement booking, and the visitation fee already paid may be transferred to the replacement Technician or service provider. Any transfer, refund or deduction is shown clearly in the booking record and receipt.',
      'Customer late cancellation, failure to provide agreed access or unavailability may result in the fee being retained where the terms were disclosed in advance and applicable law allows it. The specific cancellation window and consequences are shown before booking.',
    ],
  },
  {
    id: 'direct-payments-and-refunds',
    number: '05',
    title: 'Direct payments, refunds and chargebacks',
    paragraphs: [
      'If a Customer pays the Technician directly for labour, parts or materials, the Technician handles receipts and disputes about that payment. TapFundi cannot reverse or refund money it did not receive or control. This does not relieve a Technician of any legal refund, warranty or service obligations.',
      'Approved refunds are generally returned through the original payment method where practicable. Timing depends on banks, mobile money operators and payment networks. Users must cooperate with reasonable fraud or chargeback checks. Any nonrefundable label remains subject to mandatory consumer rights.',
    ],
  },
  {
    id: 'bill-display-and-calculation',
    number: '06',
    title: 'Required bill display and payment calculation',
    paragraphs: [
      'At booking, the Customer pays the visitation fee. The bill or receipt shows the total visitation fee and the booking fee portion included within it as a distinct line or clearly identified component. The booking fee portion is not refundable to the extent permitted by applicable law.',
      'When the job is complete, the Customer pays the service provider the final agreed service price minus the visitation fee already paid. The checkout or invoice shows the calculation clearly so the Customer is not charged twice for the same visitation amount.',
      'If the service provider does not visit the site, the visitation fee is refunded minus the disclosed booking fee portion, subject to applicable law. If the Customer agrees to a replacement provider, the booking fee for that replacement is free of charge and the existing visitation fee may be transferred to the replacement provider. If the provider attends but the job does not proceed, the visitation fee is generally retained to cover attendance and related costs, subject to applicable law and any terms disclosed before booking.',
    ],
  },
  {
    id: 'payment-partners-and-payouts',
    number: '07',
    title: 'Payment partners and payout information',
    paragraphs: [
      'A payment partner may be any payment service provider operating in the relevant jurisdiction and contracted with TapFundi or its operator to handle payments between Customers, TapFundi and independent service providers. Available payment methods, payout timelines, required completion evidence, dispute holds and supporting documents are published before booking. Payout timing may depend on completion confirmation, verification, dispute checks, provider documentation and the payment partner’s processing time.',
    ],
  },
  {
    id: 'vetting-and-service-rules',
    number: '08',
    title: 'Vetting criteria and service rules',
    paragraphs: [
      'Vetting may consider qualifications and credentials, successful jobs completed, customer ratings, the number and seriousness of customer complaints, individual or company reputation, and experience supported by prior work with TapFundi. TapFundi may request supporting documentation where needed to substantiate credentials, experience or ratings. Vetted status is not a guarantee of future performance.',
      'Rules for specific services and fee schedules may be updated from time to time and are communicated on the TapFundi website or app. The current rules relevant to a booking are displayed or made accessible before the Customer pays.',
    ],
  },
  {
    id: 'help-and-governing-law',
    number: '09',
    title: 'Help, retention and governing law',
    paragraphs: [
      'For billing or payment assistance, contact tapfundi@gmail.com with your booking reference, date, payment reference, amount and a brief summary of the issue. Do not send full card numbers, passwords or PINs.',
      'Governing law is the applicable law of the Republic of Rwanda, subject to mandatory legal protections. Data retention is limited to a maximum of five (5) years, subject to applicable law.',
    ],
  },
];

export default function BookingPaymentPolicyPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Booking, Fees and Payment Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            How booking fees, visitation fees, commission, settlement,
            completion and payment disputes work on TapFundi.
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
