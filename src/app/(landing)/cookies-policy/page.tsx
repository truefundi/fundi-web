import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Cookies and Similar Technologies Policy',
  description:
    'How TapFundi uses cookies, local storage, and similar device technologies on its website and mobile app.',
};

interface PolicySection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
}

const SECTIONS: PolicySection[] = [
  {
    id: 'scope-and-technology',
    number: '01',
    title: 'Scope and technology',
    paragraphs: [
      'This Policy applies to the TapFundi website and, where relevant, similar technologies in the mobile app. Cookies are small files stored by a browser. Similar tools may include local storage, pixels, software development kits, device identifiers and server analytics.',
    ],
  },
  {
    id: 'categories-of-use',
    number: '02',
    title: 'Categories of use',
    paragraphs: [
      'Strictly necessary technologies support login, account security, booking flow, session continuity and fraud prevention. Preference technologies remember language or display settings. Analytics tools measure visits, errors and booking completion. Communications or marketing tools measure communications or, where enabled and lawful, support relevant promotions. External service providers may operate technologies as part of hosting, payments, analytics, support or security.',
    ],
  },
  {
    id: 'consent-and-choices',
    number: '03',
    title: 'Consent and choices',
    paragraphs: [
      'Where law requires consent for optional technologies, TapFundi obtains consent before activating them and provides a way to change preferences or withdraw consent. Browser settings may block or delete cookies, though essential features may then stop working as expected.',
    ],
  },
  {
    id: 'data-retention-and-contact',
    number: '04',
    title: 'Data, retention and contact',
    paragraphs: [
      'Information gathered through cookies and similar technologies may include device identifiers, IP address, pages or screens viewed, interactions, approximate location, referral source and error data. Our Privacy Policy explains in full how personal information is used and shared.',
      'Data retention is limited to a maximum of five (5) years, subject to applicable law. Governing law is the applicable law of the Republic of Rwanda, subject to mandatory legal protections. Rules for specific services may be updated and communicated on the TapFundi website or app.',
      'If you have questions about cookies or your preferences, contact our team at tapfundi@gmail.com.',
    ],
  },
];

export default function CookiesPolicyPage() {
  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="pb-12">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Legal · Last updated October 2026
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Cookies and Similar Technologies Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            How TapFundi uses cookies and device technologies on its website and
            app.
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
              href="/privacy"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Terms and Conditions
            </Link>
            <Link
              href="/contact"
              className="text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
            >
              Contact our team
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
