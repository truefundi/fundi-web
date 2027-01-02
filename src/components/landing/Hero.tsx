'use client';

import { type FormEvent, useEffect, useState } from 'react';

const highlights = [
  { icon: 'bi-patch-check', label: 'Verified workers' },
  { icon: 'bi-cash-stack', label: 'Upfront pricing' },
  { icon: 'bi-shield-check', label: 'You approve every quote' },
];

export function Hero() {
  const [query, setQuery] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    function handleChatState(event: Event) {
      if (
        event instanceof CustomEvent &&
        typeof event.detail?.open === 'boolean'
      ) {
        setChatOpen(event.detail.open);
      }
    }

    window.addEventListener('fundi-ai-state', handleChatState);
    return () => window.removeEventListener('fundi-ai-state', handleChatState);
  }, []);

  function sendToChat(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setChatOpen(true);
    window.dispatchEvent(
      new CustomEvent('fundi-ai-request', { detail: trimmed }),
    );
    setQuery('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendToChat(query);
  }

  return (
    <section
      id="hero-section"
      className="relative z-10 flex min-h-[720px] items-center text-zinc-400 lg:min-h-[min(820px,100svh)]"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div
          className={`max-w-2xl transition-all duration-300 ${
            chatOpen
              ? 'mx-auto text-center lg:mx-0 lg:max-w-xl lg:text-left'
              : 'mx-auto text-center'
          }`}
        >
          <h1 className="whitespace-nowrap text-[17px] font-medium tracking-[-0.02em] text-zinc-300 sm:text-2xl lg:text-[32px] lg:leading-tight">
            Get verified workers with TapFundi.
          </h1>
          <p
            className={`mt-3 max-w-lg text-balance text-sm font-normal leading-relaxed text-zinc-400 sm:text-[15px] ${
              chatOpen ? 'mx-auto lg:mx-0' : 'mx-auto'
            }`}
          >
            Tell us what you need done in your own words and TapFundi will match
            you with the right verified worker.
          </p>

          {/* Hero AI ask bar hides while the right-side chat modal is open */}
          {!chatOpen && (
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="mx-auto mt-8 max-w-xl"
            >
              <label htmlFor="fundi-ai-request" className="sr-only">
                Describe the service you need
              </label>
              <div className="flex items-center gap-3 rounded-full border border-white/10 bg-zinc-900/75 p-2 pl-6 shadow-2xl shadow-black/50 backdrop-blur-md transition focus-within:border-brand-400/50 focus-within:ring-2 focus-within:ring-brand-400/20">
                <input
                  id="fundi-ai-request"
                  type="text"
                  required
                  autoComplete="off"
                  maxLength={500}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Describe the service you need..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-zinc-200 outline-none placeholder:text-zinc-500 sm:text-base"
                />
                <button
                  type="submit"
                  disabled={!query.trim()}
                  aria-label="Send your request to TapFundi AI"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <i className="bi bi-arrow-up text-lg leading-none" aria-hidden />
                </button>
              </div>
            </form>
          )}

          {/* Trust highlights with Bootstrap Icons */}
          <ul
            className={`mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-6 ${
              chatOpen ? 'justify-center lg:justify-start' : 'justify-center'
            }`}
          >
            {highlights.map(({ icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-zinc-400"
              >
                <i className={`bi ${icon} text-base leading-none text-brand-500`} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
