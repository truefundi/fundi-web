import Image from 'next/image';

export function EcosystemBanner() {
  return (
    <div
      role="region"
      aria-label="Partner apps"
      className="relative z-50 bg-black px-4 py-2 text-xs text-zinc-400 sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        {/* Advert 1: Rides */}
        <a
          href="https://www.rides.rw/download"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 transition-opacity hover:opacity-95"
        >
          <Image
            src="/images/rides-logo.png"
            alt="Rides"
            width={52}
            height={16}
            unoptimized
            className="h-[14px] w-auto object-contain"
          />
          <span aria-hidden className="text-zinc-600">
            ·
          </span>
          <span className="text-zinc-300">
            Heading out? Move smoothly with Rides.
          </span>
          <span className="font-semibold text-brand-400 transition-colors group-hover:text-brand-300 group-hover:underline">
            Get Rides App Now
          </span>
        </a>

        {/* Pipe separator */}
        <span
          aria-hidden
          className="hidden select-none text-zinc-700 md:inline"
        >
          |
        </span>

        {/* Advert 2: Eventis */}
        <a
          href="https://eventis.today"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 transition-opacity hover:opacity-95"
        >
          <span
            aria-label="Eventis"
            className="inline-flex items-baseline font-semibold tracking-tight text-brand-500"
          >
            <svg
              viewBox="8 0 128 126"
              fill="none"
              aria-hidden="true"
              className="-mr-[1px] h-[14px] w-auto translate-y-[2px]"
            >
              <circle cx="108" cy="13" r="11" fill="currentColor" />
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M63 28c-27 0-47 19-47 46s20 46 47 46c21 0 37-11 47-28l-18-9c-6 12-16 19-29 19-16 0-27-9-30-23l50-1 47-47c5-5 0-12-6-9L91 42C83 33 74 28 63 28Zm-29 35c4-13 14-20 29-20 12 0 21 6 25 17l-54 3Z"
              />
            </svg>
            <span className="text-[13px] leading-none text-brand-500">
              ventis
            </span>
          </span>
          <span aria-hidden className="text-zinc-600">
            ·
          </span>
          <span className="text-zinc-300">
            Connecting people with possibilities.
          </span>
          <span className="font-semibold text-brand-400 transition-colors group-hover:text-brand-300 group-hover:underline">
            Explore Eventis
          </span>
        </a>
      </div>
    </div>
  );
}
