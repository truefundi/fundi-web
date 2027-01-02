'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  SERVICE_CATALOG,
  TOTAL_SERVICE_COUNT,
} from '@/config/service-catalog';
import { AppDownloadSection } from './AppDownloadSection';

export function Services() {
  const [search, setSearch] = useState('');
  // Start with all categories collapsed so the eye rests closed until a category is opened
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [isBlinking, setIsBlinking] = useState(false);
  const blinkTimerRef = useRef<number | null>(null);

  const trimmedQuery = search.trim().toLowerCase();

  const filteredCatalog = useMemo(() => {
    if (!trimmedQuery) return SERVICE_CATALOG;

    return SERVICE_CATALOG.map((group) => {
      const categoryMatches = group.name.toLowerCase().includes(trimmedQuery);
      const matchingServices = categoryMatches
        ? group.services
        : group.services.filter((service) =>
            service.toLowerCase().includes(trimmedQuery),
          );

      return {
        ...group,
        services: matchingServices,
      };
    }).filter((group) => group.services.length > 0);
  }, [trimmedQuery]);

  const visibleServiceCount = useMemo(
    () => filteredCatalog.reduce((sum, group) => sum + group.services.length, 0),
    [filteredCatalog],
  );

  const hasOpenCategory = trimmedQuery
    ? filteredCatalog.length > 0
    : openIds.length > 0;

  const isEyeOpen = hasOpenCategory && !isBlinking;

  const allExpanded =
    filteredCatalog.length > 0 &&
    filteredCatalog.every((group) => openIds.includes(group.id));

  useEffect(() => {
    return () => {
      if (blinkTimerRef.current !== null) {
        window.clearTimeout(blinkTimerRef.current);
      }
    };
  }, []);

  function triggerBlink() {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    if (blinkTimerRef.current !== null) {
      window.clearTimeout(blinkTimerRef.current);
    }

    setIsBlinking(true);
    blinkTimerRef.current = window.setTimeout(() => {
      setIsBlinking(false);
      blinkTimerRef.current = null;
    }, 120);
  }

  function toggleCategory(id: string) {
    const alreadyOpen = openIds.includes(id);

    if (alreadyOpen) {
      // Collapse this category
      setOpenIds((current) => current.filter((item) => item !== id));
      return;
    }

    // If another category was already open, trigger a subtle natural blink as focus switches
    if (openIds.length > 0) {
      triggerBlink();
    }

    // Single-category focus keeps the 162-service list compact and scannable
    setOpenIds([id]);
  }

  function handleToggleAll() {
    if (allExpanded) {
      setOpenIds([]);
    } else {
      if (openIds.length > 0) triggerBlink();
      setOpenIds(filteredCatalog.map((group) => group.id));
    }
  }

  const eyeTransition = isBlinking
    ? 'duration-[95ms] ease-in'
    : isEyeOpen
      ? 'duration-[360ms] ease-out'
      : 'duration-[320ms] ease-in-out';

  return (
    <div className="relative overflow-x-clip bg-black text-zinc-400">
      <section id="services" className="relative scroll-mt-16 bg-black">
        <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-12 lg:items-start">
          {/* Pinned eye artwork — exact 2:3 stacked open & closed photorealistic frames */}
          <div
            aria-hidden
            className="pointer-events-none sticky top-0 z-0 flex h-[100svh] w-full items-center justify-center overflow-hidden lg:col-span-5 lg:justify-start"
          >
            <div className="relative aspect-[2/3] h-full max-h-[920px] shrink-0 overflow-hidden">
              {/* Open eye base layer */}
              <Image
                src="/images/services-bg.jpg"
                alt=""
                fill
                priority
                unoptimized
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover object-center opacity-45 lg:opacity-95"
              />

              {/* Pixel-aligned photorealistic closed-eye layer */}
              <Image
                src="/images/services-bg-closed.jpg"
                alt=""
                fill
                priority
                unoptimized
                sizes="(min-width: 1024px) 42vw, 100vw"
                className={`object-cover object-center will-change-[opacity] transition-opacity ${eyeTransition} ${
                  isEyeOpen
                    ? 'opacity-0'
                    : 'opacity-45 lg:opacity-95'
                }`}
              />

              {/* Seamless black edge fades around the locked frame */}
              <div className="absolute inset-0 bg-black/40 lg:bg-transparent" />
              <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-black via-black/70 to-transparent" />
              <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/80 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black via-black/75 to-transparent" />
            </div>
          </div>

          {/* Scrolling right-side grouped services directory */}
          <div className="relative z-10 -mt-[100svh] px-4 pb-20 pt-28 sm:px-6 sm:pb-24 sm:pt-32 lg:col-span-7 lg:mt-0 lg:px-8">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
              {SERVICE_CATALOG.length}+ Categories · {TOTAL_SERVICE_COUNT}+ Services
            </p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-0.02em] text-zinc-300 sm:text-4xl">
              Are you looking for ?
            </h1>

            {/* Instant search + expand/collapse bar */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 items-center gap-2.5 rounded-full border border-white/10 bg-zinc-900/80 px-4 py-2.5 backdrop-blur-md transition focus-within:border-brand-400/60 focus-within:ring-2 focus-within:ring-brand-400/20">
                <i className="bi bi-search text-sm text-zinc-600" aria-hidden />
                <label htmlFor="service-search" className="sr-only">
                  Search services
                </label>
                <input
                  id="service-search"
                  type="text"
                  autoComplete="off"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search services..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-200"
                  >
                    <i className="bi bi-x-lg text-xs leading-none" aria-hidden />
                  </button>
                )}
              </div>

              {!trimmedQuery && (
                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="shrink-0 self-start rounded-full border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 transition hover:border-brand-500/50 hover:text-brand-400 sm:self-auto"
                >
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
              )}
            </div>

            {trimmedQuery && (
              <p className="mt-3 text-xs text-zinc-500">
                Showing {visibleServiceCount}{' '}
                {visibleServiceCount === 1 ? 'service' : 'services'} in{' '}
                {filteredCatalog.length}{' '}
                {filteredCatalog.length === 1 ? 'category' : 'categories'}
              </p>
            )}

            {/* Collapsible category list */}
            {filteredCatalog.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-white/10 bg-zinc-950/70 p-8 text-center">
                <i className="bi bi-search text-2xl text-zinc-500" aria-hidden />
                <p className="mt-3 text-sm text-zinc-400">
                  No services matched &ldquo;{search.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="mt-4 rounded-full border border-brand-500 px-4 py-1.5 text-xs font-medium text-brand-400 transition hover:bg-brand-500/10"
                >
                  Show all services
                </button>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {filteredCatalog.map((group) => {
                  const originalIndex = SERVICE_CATALOG.findIndex(
                    (item) => item.id === group.id,
                  );
                  const num = String(originalIndex + 1).padStart(2, '0');
                  const isOpen = Boolean(trimmedQuery) || openIds.includes(group.id);

                  return (
                    <li key={group.id}>
                      <button
                        type="button"
                        onClick={() => toggleCategory(group.id)}
                        aria-expanded={isOpen}
                        className="group flex w-full items-center gap-3.5 py-4 text-left transition-colors hover:bg-white/[0.02] sm:gap-4 sm:px-3"
                      >
                        <span className="font-mono text-xs font-medium tracking-[0.16em] text-brand-500">
                          [ {num} ]
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium tracking-tight text-zinc-200 transition-colors group-hover:text-brand-400">
                            {group.name}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {group.services.length}{' '}
                            {group.services.length === 1 ? 'service' : 'services'}
                          </span>
                        </span>

                        <i
                          className={`bi bi-chevron-down shrink-0 text-sm text-zinc-500 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-brand-400' : ''
                          }`}
                          aria-hidden
                        />
                      </button>

                      {isOpen && (
                        <div className="pb-5 pl-2 pr-1 pt-1 sm:pl-14 sm:pr-3">
                          <div className="flex flex-wrap gap-2">
                            {group.services.map((service) => (
                              <span
                                key={service}
                                className="inline-flex items-center rounded-full border border-white/10 bg-zinc-950/80 px-3.5 py-1.5 text-xs text-zinc-400"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      <AppDownloadSection />
    </div>
  );
}
