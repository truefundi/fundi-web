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
  text: 'Hi! Ask me about TapFundi services, visitation fees, payments or how TapFundi works. You can keep asking as many questions as you want here.',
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

  // Broadcast open/closed state so the centered Hero hides while the left chat drawer is open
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

  return (
    <>
      {/* Floating right-side AI chat modal (non-blocking so users can keep reading & scrolling the page) */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="TapFundi AI chat"
          className="fixed bottom-4 right-4 top-20 z-[70] flex w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12]/95 text-zinc-400 shadow-2xl shadow-black/80 backdrop-blur-xl sm:bottom-6 sm:right-6"
        >
          <header className="flex items-center justify-between border-b border-white/10 bg-black/70 px-5 py-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white shadow-md shadow-brand-500/25">
                <i className="bi bi-stars text-lg leading-none" aria-hidden />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-zinc-200">TapFundi AI</h2>
                <p className="text-xs text-zinc-400">Ask anything about services, fees &amp; booking</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-200"
                >
                  <i className="bi bi-arrow-counterclockwise text-base leading-none" aria-hidden />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close TapFundi AI chat"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-200"
              >
                <i className="bi bi-x-lg text-sm leading-none" aria-hidden />
              </button>
            </div>
          </header>

          <div
            ref={threadRef}
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-2.5 ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400">
                    <i className="bi bi-stars text-xs leading-none" aria-hidden />
                  </span>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'rounded-tr-sm bg-brand-500 text-white'
                      : 'rounded-tl-sm border border-white/10 bg-zinc-900/80 text-zinc-300'
                  }`}
                >
                  {message.matchedCategory && (
                    <span className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/10 px-2.5 py-0.5 text-[11px] font-medium text-brand-400">
                      <i className="bi bi-grid text-[10px]" aria-hidden />
                      {message.matchedCategory}
                    </span>
                  )}
                  <p className="whitespace-pre-line">{message.text}</p>
                  {message.cta && (
                    <Link
                      href={message.cta.href}
                      onClick={() => setIsOpen(false)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-400 transition-colors hover:text-brand-300"
                    >
                      {message.cta.label}
                      <i className="bi bi-arrow-up-right text-[11px]" aria-hidden />
                    </Link>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400">
                  <i className="bi bi-stars text-xs leading-none" aria-hidden />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-white/10 bg-zinc-900/80 px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-400 [animation-delay:300ms]" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="border-t border-white/10 bg-black/70 p-4 backdrop-blur-md"
          >
            <label htmlFor="fundi-ai-chat-message" className="sr-only">
              Ask TapFundi AI a question
            </label>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900/90 p-1.5 pl-4 transition focus-within:border-brand-400/50 focus-within:ring-2 focus-within:ring-brand-400/20">
              <input
                ref={inputRef}
                id="fundi-ai-chat-message"
                type="text"
                autoComplete="off"
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                maxLength={500}
                placeholder="Ask another question..."
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-200 outline-none placeholder:text-zinc-500"
              />
              <button
                type="submit"
                disabled={!request.trim() || isThinking}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <i className="bi bi-arrow-up text-base leading-none" aria-hidden />
              </button>
            </div>
            <p className="mt-2 px-2 text-[11px] text-zinc-500">
              Answers use TapFundi&apos;s site info; live availability and quotes are shown in the app.
            </p>
          </form>
        </section>
      )}

      {/* Sleek circular floating AI launcher (always visible on inner pages, and on Home after scrolling past the hero) */}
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
