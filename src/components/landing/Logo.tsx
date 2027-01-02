import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({
  dark = false,
  href = '/',
}: {
  dark?: boolean;
  href?: string;
  src?: string;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 select-none"
      aria-label="TapFundi home"
    >
      {/* Geometric three-bar F brand mark echoing the original Fundi emblem */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden
        className="h-7 w-7 shrink-0 text-brand-500 transition-transform duration-300 group-hover:scale-105"
      >
        <path
          d="M6 10.5C6 8.2 7.5 6.4 9.7 5.8L24.5 2.4C26.1 2 27.6 3.2 27.6 4.8C27.6 6 26.8 7 25.6 7.3L11.2 10.6C10.5 10.8 10 11.4 10 12.1V26.2C10 27.5 9 28.5 7.7 28.5C6.8 28.5 6 27.7 6 26.8V10.5Z"
          fill="currentColor"
        />
        <path
          d="M12.2 13.8L22.8 11.4C23.8 11.2 24.7 11.9 24.7 12.9C24.7 14.5 23.6 15.9 22 16.3L12.2 18.5V13.8Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <path
          d="M12.2 21.1L20.4 19.2C21.3 19 22.1 19.7 22.1 20.6C22.1 22 21.1 23.2 19.7 23.5L12.2 25.2V21.1Z"
          fill="currentColor"
          fillOpacity="0.68"
        />
      </svg>

      {/* Clean typographic wordmark */}
      <span className="inline-flex items-baseline text-[21px] leading-none tracking-[-0.03em]">
        <span
          className={cn(
            'font-light',
            dark ? 'text-zinc-300' : 'text-slate-700',
          )}
        >
          Tap
        </span>
        <span
          className={cn(
            'font-bold',
            dark ? 'text-zinc-200' : 'text-slate-900',
          )}
        >
          Fundi
        </span>
        <span className="ml-0.5 text-brand-500 font-bold">.</span>
      </span>
    </Link>
  );
}
