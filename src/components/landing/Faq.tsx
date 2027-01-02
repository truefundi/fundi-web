'use client';

import { useState } from 'react';
import Link from 'next/link';
import { faqs } from './content';

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(null);

  function toggleQuestion(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <section
      id="faq"
      className="relative min-h-[100svh] overflow-x-clip bg-black pb-24 pt-28 text-zinc-400 sm:pt-32"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="pb-10">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
            Support · {faqs.length} Questions
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Clear answers about booking verified workers, visitation fees,
            payments and working on TapFundi.
          </p>
        </header>

        {/* Accordion list */}
        <ul className="divide-y divide-white/10 border-y border-white/10">
          {faqs.map((item, index) => {
            const num = String(index + 1).padStart(2, '0');
            const isOpen = openId === item.id;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleQuestion(item.id)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center gap-3.5 py-5 text-left transition-colors hover:bg-white/[0.02] sm:gap-4 sm:px-2"
                >
                  <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] text-brand-500">
                    [ {num} ]
                  </span>
                  <span className="min-w-0 flex-1 text-base font-medium tracking-tight text-zinc-200 transition-colors group-hover:text-brand-400">
                    {item.question}
                  </span>
                  <i
                    className={`bi bi-chevron-down shrink-0 text-sm text-zinc-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-brand-400' : ''
                    }`}
                    aria-hidden
                  />
                </button>

                {isOpen && (
                  <div className="pb-5 pl-2 pr-2 pt-0.5 sm:pl-14 sm:pr-8">
                    <p className="text-sm leading-7 text-zinc-400">
                      {item.answer}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Still have questions */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-zinc-400">
            Still have a question? Our team is happy to help.
          </p>
          <Link
            href="/contact"
            className="rounded-full border border-brand-500 bg-transparent px-5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-brand-400 hover:bg-brand-500/10 hover:text-brand-400"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
