'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { AppDownloadSection } from './AppDownloadSection';

const HAND_FRAMES = [
  { src: '/images/how-it-works-bg.png', label: 'All 5 fingers open' },
  { src: '/images/how-it-works-hand-1.jpg?v=2', label: 'Step 01 — 1 finger closed' },
  { src: '/images/how-it-works-hand-2.jpg?v=2', label: 'Step 02 — 2 fingers closed' },
  { src: '/images/how-it-works-hand-3.jpg', label: 'Step 03 — 3 fingers closed' },
  { src: '/images/how-it-works-hand-4.jpg', label: 'Step 04 — 4 fingers closed' },
  { src: '/images/how-it-works-hand-5.jpg', label: 'Step 05 — All 5 fingers closed' },
];

const PAIRED_STEPS = [
  {
    number: '01',
    customer: {
      title: 'Choose a service',
      description:
        'Pick from more than 162+ services across 14+ categories and share what you need.',
    },
    worker: {
      title: 'Create your profile',
      description:
        'Register in the app and list your skills, pricing, service area and availability.',
    },
  },
  {
    number: '02',
    customer: {
      title: 'Match and connect',
      description:
        'Review available verified workers nearby or online and compare profiles and ratings.',
    },
    worker: {
      title: 'Get verified',
      description:
        'Submit your ID, qualifications, experience and payout details for verification.',
    },
  },
  {
    number: '03',
    customer: {
      title: 'Chat and agree scope',
      description:
        'Message directly to confirm job details, materials, timing and an upfront estimate.',
    },
    worker: {
      title: 'Receive matching requests',
      description:
        'Review customer details, chat directly and accept bookings that fit your schedule.',
    },
  },
  {
    number: '04',
    customer: {
      title: 'Book with upfront pricing',
      description:
        'See the visitation fee and booking fee clearly before confirming and approve every quote.',
    },
    worker: {
      title: 'Agree and deliver',
      description:
        'Confirm scope and pricing before work starts, then complete every job with care.',
    },
  },
  {
    number: '05',
    customer: {
      title: 'Complete, settle and rate',
      description:
        'Pay the final agreed price minus your visitation fee already paid and share feedback.',
    },
    worker: {
      title: 'Get paid and grow',
      description:
        'Receive settlements smoothly, collect strong customer ratings and grow your reputation.',
    },
  },
];

export function HowItWorks() {
  const [activeStage, setActiveStage] = useState(0);
  const [focusedSide, setFocusedSide] = useState<'customer' | 'worker' | null>(
    null,
  );
  const stickyRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;

    const updateStage = () => {
      rafId = 0;

      if (window.scrollY < 32) {
        setActiveStage(0);
        return;
      }

      const stickyBottom =
        stickyRef.current?.getBoundingClientRect().bottom ??
        window.innerHeight * 0.42;
      const triggerY = stickyBottom + window.innerHeight * 0.16;

      let nextStage = 0;
      for (let i = 0; i < rowRefs.current.length; i++) {
        const el = rowRefs.current[i];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          nextStage = i + 1;
        }
      }

      setActiveStage(nextStage);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateStage);
      }
    };

    updateStage();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  function scrollToStep(index: number) {
    const row = rowRefs.current[index];
    if (!row) return;
    const stickyHeight = stickyRef.current?.offsetHeight ?? 260;
    const targetTop =
      row.getBoundingClientRect().top + window.scrollY - stickyHeight - 72;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }

  return (
    <div className="relative overflow-x-clip bg-black text-zinc-400">
      <section
        id="how-it-works"
        className="relative scroll-mt-16 pb-20 pt-28 sm:pb-28 sm:pt-32"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Centered header */}
          <div className="mx-auto max-w-5xl text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
              How TapFundi Works
            </p>
            <h1 className="mt-3 text-2xl font-medium tracking-[-0.025em] text-zinc-200 sm:whitespace-nowrap sm:text-4xl lg:text-5xl">
              Where need meets skilled hands.
            </h1>
            <p className="mx-auto mt-4 text-sm leading-relaxed text-zinc-400 lg:whitespace-nowrap">
              Two sides, one simple flow. Whether you are requesting help or
              offering your craft, TapFundi brings both hands together.
            </p>
          </div>

          {/* Sticky Hands Stage: fingers fold 1 by 1 (0 -> 5) as the user scrolls through steps 01 -> 05 */}
          <div
            ref={stickyRef}
            className="sticky top-16 z-20 -mx-4 mt-8 bg-black px-4 pb-4 pt-3 sm:-mx-6 sm:mt-10 sm:px-6 lg:-mx-8 lg:px-8"
          >
            {/* Soft fade below the sticky bar so scrolling steps glide cleanly underneath with zero text collision */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-full h-8 bg-gradient-to-b from-black via-black/80 to-transparent"
            />

            <div className="relative mx-auto max-w-3xl">
              {/* Soft primary-blue studio glow intensifying subtly as both hands close */}
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[42%] h-32 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/20 blur-[70px] transition-opacity duration-500 sm:h-40 sm:w-64"
                style={{ opacity: 0.35 + activeStage * 0.12 }}
              />

              {/* Pixel-aligned stacked hand frames (all preloaded for instant, zero-flicker transitions) */}
              <div
                className="relative mx-auto aspect-[16/9] max-h-[210px] w-full overflow-hidden sm:max-h-[260px] lg:max-h-[300px]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 86% 82% at 50% 50%, black 55%, transparent 100%)',
                  maskImage:
                    'radial-gradient(ellipse 86% 82% at 50% 50%, black 55%, transparent 100%)',
                }}
              >
                {HAND_FRAMES.map((frame, index) => (
                  <Image
                    key={frame.src}
                    src={frame.src}
                    alt={index === activeStage ? frame.label : ''}
                    aria-hidden={index !== activeStage}
                    fill
                    priority
                    unoptimized
                    sizes="(min-width: 1024px) 768px, 100vw"
                    className={cn(
                      'object-contain object-center invert mix-blend-screen will-change-[opacity] transition-opacity duration-300 ease-out',
                      index === activeStage ? 'opacity-70' : 'opacity-0',
                    )}
                  />
                ))}
              </div>

              {/* Subtle captions directly beneath each hand + 5-finger progress indicator */}
              <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] sm:text-[11px]">
                <span
                  className={cn(
                    'text-right transition-colors duration-300',
                    focusedSide === 'customer'
                      ? 'text-brand-400'
                      : 'text-zinc-500',
                  )}
                >
                  Need a service
                </span>

                <div
                  className="flex items-center gap-1.5"
                  aria-label="Scroll step progress"
                >
                  {PAIRED_STEPS.map((step, index) => {
                    const stepNum = index + 1;
                    const isPassed = activeStage >= stepNum;
                    const isCurrent = activeStage === stepNum;

                    return (
                      <button
                        key={step.number}
                        type="button"
                        onClick={() => scrollToStep(index)}
                        aria-label={`Jump to step ${step.number}`}
                        className={cn(
                          'h-1.5 rounded-full transition-all duration-300',
                          isCurrent
                            ? 'w-6 bg-brand-400'
                            : isPassed
                              ? 'w-2.5 bg-brand-500/60'
                              : 'w-2 bg-white/15 hover:bg-white/30',
                        )}
                      />
                    );
                  })}
                </div>

                <span
                  className={cn(
                    'text-left transition-colors duration-300',
                    focusedSide === 'worker'
                      ? 'text-brand-400'
                      : 'text-zinc-500',
                  )}
                >
                  Offer your skills
                </span>
              </div>
            </div>
          </div>

          {/* Column Headings above the 5 paired rows */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1px_1fr] lg:gap-12">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
                For Customers
              </p>
              <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-2xl">
                Request a skilled worker
              </h2>
            </div>

            <div aria-hidden className="hidden lg:block" />

            <div className="hidden lg:block">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
                For Workers
              </p>
              <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-2xl">
                Turn your skills into income
              </h2>
            </div>
          </div>

          {/* 5 Paired Scroll Steps — each row folds 1 finger on both hands */}
          <ol className="mt-6 divide-y divide-white/[0.06]">
            {PAIRED_STEPS.map((step, index) => {
              const stepNum = index + 1;
              const isCurrent = activeStage === stepNum;
              const isPassed = activeStage >= stepNum;

              return (
                <li
                  key={step.number}
                  ref={(el) => {
                    rowRefs.current[index] = el;
                  }}
                  onClick={() => scrollToStep(index)}
                  className={cn(
                    'cursor-pointer py-10 transition-opacity duration-300 sm:py-12',
                    activeStage > 0 && !isPassed ? 'opacity-55' : 'opacity-100',
                  )}
                >
                  <div className="grid gap-8 lg:grid-cols-[1fr_1px_1fr] lg:gap-12">
                    {/* Left: Customer step */}
                    <div
                      onMouseEnter={() => setFocusedSide('customer')}
                      onMouseLeave={() => setFocusedSide(null)}
                      className={cn(
                        'flex items-start gap-4 transition-opacity duration-300',
                        focusedSide === 'worker'
                          ? 'lg:opacity-50'
                          : 'opacity-100',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 shrink-0 whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] transition-colors duration-300',
                          isCurrent
                            ? 'text-brand-400'
                            : isPassed
                              ? 'text-brand-500'
                              : 'text-zinc-600',
                        )}
                      >
                        [ {step.number} ]
                      </span>
                      <div>
                        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-500 lg:hidden">
                          For Customers
                        </p>
                        <h3
                          className={cn(
                            'text-base font-medium tracking-tight transition-colors duration-300 sm:text-lg',
                            isCurrent ? 'text-zinc-100' : 'text-zinc-200',
                          )}
                        >
                          {step.customer.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-7 text-zinc-400">
                          {step.customer.description}
                        </p>
                      </div>
                    </div>

                    {/* Center vertical hairline segment */}
                    <div
                      aria-hidden
                      className={cn(
                        'hidden transition-colors duration-300 lg:block',
                        isPassed ? 'bg-brand-500/35' : 'bg-white/10',
                      )}
                    />

                    {/* Right: Worker step */}
                    <div
                      onMouseEnter={() => setFocusedSide('worker')}
                      onMouseLeave={() => setFocusedSide(null)}
                      className={cn(
                        'flex items-start gap-4 transition-opacity duration-300',
                        focusedSide === 'customer'
                          ? 'lg:opacity-50'
                          : 'opacity-100',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 shrink-0 whitespace-nowrap font-mono text-xs font-medium tracking-[0.16em] transition-colors duration-300',
                          isCurrent
                            ? 'text-brand-400'
                            : isPassed
                              ? 'text-brand-500'
                              : 'text-zinc-600',
                        )}
                      >
                        [ {step.number} ]
                      </span>
                      <div>
                        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-500 lg:hidden">
                          For Workers
                        </p>
                        <h3
                          className={cn(
                            'text-base font-medium tracking-tight transition-colors duration-300 sm:text-lg',
                            isCurrent ? 'text-zinc-100' : 'text-zinc-200',
                          )}
                        >
                          {step.worker.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-7 text-zinc-400">
                          {step.worker.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Bottom links aligned cleanly under each column */}
          <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_1px_1fr] lg:gap-12">
            <div>
              <Link
                href="/services"
                className="inline-block text-sm text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                Explore 162+ services
              </Link>
            </div>
            <div aria-hidden className="hidden lg:block" />
            <div>
              <Link
                href="/for-workers"
                className="inline-block text-sm text-zinc-300 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
              >
                See verification requirements
              </Link>
            </div>
          </div>
        </div>
      </section>

      <AppDownloadSection />
    </div>
  );
}
