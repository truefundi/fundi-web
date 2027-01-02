import Image from 'next/image';
import { cn } from '@/lib/utils';
import { StoreButton } from './StoreButton';

interface AppDownloadSectionProps {
  /** When true, renders as the primary full-height section on /download. */
  asPage?: boolean;
}

export function AppDownloadSection({ asPage = false }: AppDownloadSectionProps) {
  const HeadingTag = asPage ? 'h1' : 'h2';

  const content = (
    <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-0">
      <div
        className={cn(
          'lg:col-span-7',
          asPage
            ? 'py-4 lg:pr-12'
            : 'px-6 py-10 sm:px-10 sm:py-12 lg:py-14 lg:pl-14 lg:pr-8',
        )}
      >
        <HeadingTag className="text-2xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-3xl lg:text-4xl">
          Hire smarter, get hired faster with 100% confidence.
        </HeadingTag>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          Download TapFundi, find trusted service providers, and manage all your
          service requests in one app.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <StoreButton store="google-play" />
          <StoreButton store="app-store" />
        </div>

        {asPage && (
          <div className="mt-6 space-y-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
              OR
            </p>
            <div className="flex items-center gap-5">
              <div className="h-28 w-28 shrink-0">
                <Image
                  src="/images/tapfundi-download-qr.png"
                  alt="Scan QR code to download TapFundi"
                  width={112}
                  height={112}
                  unoptimized
                  className="h-full w-full object-contain invert"
                />
              </div>
              <p className="text-sm font-medium text-zinc-200">
                Scan to download
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Branded TapFundi iPhone screen showcase */}
      <div className="relative h-96 w-full sm:h-[440px] lg:col-span-5 lg:h-full lg:min-h-[490px]">
        {asPage && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-6 rounded-full bg-brand-500/15 blur-[90px]"
          />
        )}
        <div
          className="relative h-full w-full overflow-hidden"
          style={
            asPage
              ? {
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, black 14%, black 66%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 78%, transparent 100%)',
                  WebkitMaskComposite: 'source-in',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, black 14%, black 66%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 78%, transparent 100%)',
                  maskComposite: 'intersect',
                }
              : undefined
          }
        >
          <Image
            src="/images/tapfundi-app-mockup.jpg"
            alt="TapFundi mobile app icon on iPhone home screen"
            fill
            priority={asPage}
            unoptimized
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="object-cover object-top"
          />
          {!asPage && (
            <>
              <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#08090c] via-[#08090c]/60 to-transparent lg:block" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#08090c] via-[#08090c]/40 to-transparent lg:hidden" />
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="download"
      className={cn(
        'relative z-10 scroll-mt-16 overflow-hidden bg-black',
        asPage
          ? 'flex min-h-[100svh] items-center pb-16 pt-28 sm:pb-20 sm:pt-32'
          : 'py-16 sm:py-20',
      )}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {asPage ? (
          content
        ) : (
          <div className="chamfer-card bg-white/[0.12] p-[1px]">
            <div className="chamfer-card relative overflow-hidden bg-[#08090c]">
              {/* Subtle primary-blue ambient glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-brand-500/15 blur-[100px]"
              />
              {content}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
