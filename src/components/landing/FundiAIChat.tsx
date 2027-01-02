'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  getFundiAIReply,
  type FundiChatMessage,
} from '@/lib/fundi-ai';

const INITIAL_MESSAGE: FundiChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hi! Ask me about TapFundi services, visitation fees, payments or how TapFundi works.',
};

export function FundiAIChat() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [isOpen, setIsOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [request, setRequest] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<FundiChatMessage[]>([INITIAL_MESSAGE]);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  const enqueueAnswer = useCallback((submittedText: string) => {
    const trimmed = submittedText.trim();
    if (!trimmed) return;

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: 'user', text: trimmed },
    ]);
    setIsThinking(true);

    replyTimerRef.current = window.setTimeout(() => {
      const reply = getFundiAIReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: reply.text,
          matchedCategory: reply.matchedCategory,
          cta: reply.cta,
        },
      ]);
      setIsThinking(false);
    }, 280);
  }, []);

  // On Home, reveal the floating launcher once the user scrolls past the hero ask bar
  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(false);
      return;
    }

    const onScroll = () => setScrolledPastHero(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  // Broadcast open/closed state so the Hero ask bar hides while the right modal is open
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('fundi-ai-state', { detail: { open: isOpen } }),
    );
  }, [isOpen]);

  useEffect(() => {
    function handleHeroRequest(event: Event) {
      if (!(event instanceof CustomEvent) || typeof event.detail !== 'string') {
        return;
      }

      const submittedRequest = event.detail.trim();
      if (!submittedRequest) return;

      setIsOpen(true);
      setRequest('');
      enqueueAnswer(submittedRequest);
    }

    window.addEventListener('fundi-ai-request', handleHeroRequest);
    return () => window.removeEventListener('fundi-ai-request', handleHeroRequest);
  }, [enqueueAnswer]);

  useEffect(() => {
    if (!isOpen) return;
    const thread = threadRef.current;
    if (thread) {
      thread.scrollTo({ top: thread.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isThinking, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 100);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = request.trim();
    if (!trimmed || isThinking) return;

    enqueueAnswer(trimmed);
    setRequest('');
  }

  function handleReset() {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsThinking(false);
    setMessages([INITIAL_MESSAGE]);
    setRequest('');
    inputRef.current?.focus();
  }

  const canSend = Boolean(request.trim()) && !isThinking;

  return (
    <>
      {/* Floating right-side AI chat modal (non-blocking so users can keep reading & scrolling) */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="TapFundi AI chat"
          className="fixed bottom-4 right-4 top-20 z-[70] flex w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-[#06070a]/95 text-zinc-400 shadow-[0_24px_80px_rgba(0,0,0,0.88)] backdrop-blur-2xl sm:bottom-6 sm:right-6"
        >
          {/* Signature primary-blue top hairline glow */}
          <div
            aria-hidden
            className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-brand-500/80 to-transparent"
          />

          {/* Clean architectural header with TapFundi F mark */}
          <header className="flex items-center justify-between border-b border-white/[0.07] bg-black/60 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-brand-500/40 bg-brand-500/10 text-brand-400">
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path
                    d="M6 6.5C6 5.67 6.67 5 7.5 5H22L19.8 9.2H10.5V12.6H18.5L16.5 16.6H10.5V23H6V6.5Z"
                    fill="currentColor"
                  />
                </svg>
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#06070a] bg-brand-400"
                />
              </div>
              <div>
                <h2 className="text-sm font-medium tracking-tight text-zinc-200">
                  TapFundi AI
                </h2>
                <p className="text-[11px] text-zinc-500">
                  Services, fees &amp; booking help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                >
                  <i
                    className="bi bi-arrow-counterclockwise text-sm leading-none"
                    aria-hidden
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close TapFundi AI chat"
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
              >
                <i className="bi bi-x-lg text-xs leading-none" aria-hidden />
              </button>
            </div>
          </header>

          {/* Scrollable message thread */}
          <div
            ref={threadRef}
            aria-live="polite"
            className="flex-1 space-y-5 overflow-y-auto px-5 py-5"
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';

              if (isUser) {
                return (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-brand-500 px-4 py-2.5 text-sm leading-relaxed !text-white shadow-md shadow-brand-500/20">
                      <p className="whitespace-pre-line !text-white">
                        {message.text}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={message.id} className="flex flex-col items-start">
                  <span className="mb-1.5 pl-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-500">
                    TapFundi
                  </span>
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-sm leading-relaxed text-zinc-300">
                    {message.matchedCategory && (
                      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-400">
                        <i className="bi bi-grid text-[10px]" aria-hidden />
                        {message.matchedCategory}
                      </span>
                    )}
                    <p className="whitespace-pre-line text-zinc-300">
                      {message.text}
                    </p>
                    {message.cta && (
                      <div className="mt-3 pt-1">
                        <Link
                          href={message.cta.href}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/40 bg-brand-500/10 px-3.5 py-1.5 text-xs font-medium text-brand-400 transition-colors hover:border-brand-400 hover:bg-brand-500/20"
                        >
                          {message.cta.label}
                          <i
                            className="bi bi-arrow-up-right text-[11px]"
                            aria-hidden
                          />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isThinking && (
              <div className="flex flex-col items-start">
                <span className="mb-1.5 pl-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-500">
                  TapFundi
                </span>
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.03] px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400 [animation-delay:300ms]" />
                </div>
              </div>
            )}
          </div>

          {/* Minimal dark-glass composer */}
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="border-t border-white/[0.07] bg-black/70 px-4 py-3.5"
          >
            <label htmlFor="fundi-ai-chat-message" className="sr-only">
              Ask TapFundi AI a question
            </label>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-zinc-950/90 p-1.5 pl-4 transition focus-within:border-brand-500/60 focus-within:ring-2 focus-within:ring-brand-500/20">
              <input
                ref={inputRef}
                id="fundi-ai-chat-message"
                type="text"
                autoComplete="off"
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                maxLength={500}
                placeholder="Ask a question..."
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className={
                  canSend
                    ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-sm shadow-brand-500/30 transition-all hover:bg-brand-400'
                    : 'flex h-8 w-8 shrink-0 cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-600 transition-all'
                }
              >
                <i
                  className="bi bi-arrow-up text-sm leading-none"
                  aria-hidden
                />
              </button>
            </div>
            <p className="mt-2 text-center font-mono text-[10px] tracking-[0.06em] text-zinc-600">
              Live quotes &amp; bookings are available in the TapFundi app
            </p>
          </form>
        </section>
      )}

      {/* Sleek circular floating AI launcher */}
      {!isOpen && (!isHome || scrolledPastHero) && (
        <div className="fixed bottom-5 right-5 z-[60] sm:bottom-6 sm:right-6">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-expanded={isOpen}
            aria-label="Ask TapFundi AI"
            title="Ask TapFundi AI"
            className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-brand-500/70 bg-black/85 text-brand-400 shadow-[0_8px_30px_rgba(0,122,255,0.28)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-brand-400 hover:bg-brand-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <i className="bi bi-chat-dots text-xl leading-none" aria-hidden />
            <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-white/10 bg-black/90 px-3 py-1.5 text-xs font-medium text-zinc-200 opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 sm:block">
              Ask TapFundi AI
            </span>
          </button>
        </div>
      )}
    </>
  );
}
