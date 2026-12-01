'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_STYLE } from '@/config/services';
import { cn } from '@/lib/utils';
import { SectionHeading } from './SectionHeading';
import { serviceDescriptions } from './content';
import { BookingFeePaymentModal } from '@/components/payments/BookingFeePaymentModal';
import { publicCatalogApi, type PublicCatalogService } from '@/lib/api/endpoints/services';
import { Smartphone } from 'lucide-react';

function findMatchingCatalogService(
  categoryLabel: string,
  catalogServices: PublicCatalogService[],
): PublicCatalogService | undefined {
  const normalized = categoryLabel.trim().toLowerCase();
  const slugified = normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return catalogServices.find((item) => {
    const itemName = item.name?.trim().toLowerCase() ?? '';
    const itemSlug = item.slug?.trim().toLowerCase() ?? '';
    return (
      itemName === normalized ||
      (slugified && itemSlug === slugified) ||
      itemName.includes(normalized) ||
      normalized.includes(itemName)
    );
  });
}

export function Services() {
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const catalogQuery = useQuery({
    queryKey: ['public-catalog-services'],
    queryFn: () => publicCatalogApi.listServices(),
    staleTime: 60_000,
    retry: 1,
  });

  const matchedService = useMemo(() => {
    if (!selectedService || !catalogQuery.data?.length) return undefined;
    return findMatchingCatalogService(selectedService, catalogQuery.data);
  }, [selectedService, catalogQuery.data]);

  const resolvedFallbackAmount = useMemo(() => {
    if (!matchedService) return undefined;
    const fee = matchedService.customerBookingFee ?? matchedService.bookingFee;
    return typeof fee === 'number' && fee > 0 ? fee : undefined;
  }, [matchedService]);

  return (
    <>
      <section id="services" className="scroll-mt-16 bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="One app for every repair"
            description="From a flickering light to a truck that will not start, Fundi covers the skilled trades you need most."
          />

          <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_CATEGORIES.map((category) => {
              const { icon: Icon, className } = SERVICE_CATEGORY_STYLE[category];
              const liveMatch = catalogQuery.data?.length
                ? findMatchingCatalogService(category, catalogQuery.data)
                : undefined;
              const displayFee =
                liveMatch?.customerBookingFee ?? liveMatch?.bookingFee ?? null;

              return (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => setSelectedService(category)}
                    className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                  >
                    <span
                      className={cn(
                        'flex h-12 w-12 items-center justify-center rounded-xl',
                        className,
                      )}
                    >
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-base font-semibold text-slate-900">
                      {category}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {serviceDescriptions[category]}
                    </p>
                    <span className="mt-4 inline-block text-xs font-semibold text-brand-600">
                      {typeof displayFee === 'number' && displayFee > 0
                        ? `Pay booking fee (${displayFee.toLocaleString()} RWF) →`
                        : 'Pay booking fee →'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-slate-900 py-14 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="max-w-4xl text-4xl font-bold text-white sm:text-5xl">
            Hire smarter, get hired faster with 100% confidence.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
            Connect with trusted fundis and manage your jobs from the Fundi app.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <span
              className="inline-flex min-h-14 items-center gap-3 rounded-lg bg-brand-500 px-6 py-3 font-semibold text-white"
              aria-label="Google Play, coming soon"
            >
              <Smartphone className="h-6 w-6 shrink-0" aria-hidden />
              Download on Google Play
            </span>
            <span
              className="inline-flex min-h-14 items-center gap-3 rounded-lg border border-slate-500 px-6 py-3 font-semibold text-white"
              aria-label="iOS, coming soon"
            >
              <Smartphone className="h-6 w-6 shrink-0" aria-hidden />
              Download on iOS
            </span>
          </div>
        </div>
      </section>

      <BookingFeePaymentModal
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        serviceCategoryId={matchedService?.id}
        serviceName={matchedService?.name ?? selectedService ?? 'Service'}
        fallbackAmount={resolvedFallbackAmount}
      />
    </>
  );
}
