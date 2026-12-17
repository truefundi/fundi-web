// From Uiverse.io by Yaya12085 - https://uiverse.io/Yaya12085/wicked-eel-22
// MIT License, Copyright (c) Yaya12085, Yaya12085 (Yaya Mohamed), Yaya12085 (Yaya Mohamed)

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { AppStoreIcon, GooglePlayIcon } from './store-icons';

type Store = 'app-store' | 'google-play';

type StoreButtonProps = {
  store: Store;
  className?: string;
  tone?: 'dark' | 'light';
  href?: string;
};

const storeCopy: Record<Store, { caption: string; name: string; ariaLabel: string }> = {
  'app-store': {
    caption: 'Download on the',
    name: 'App Store',
    ariaLabel: 'App Store, coming soon',
  },
  'google-play': {
    caption: 'Download on the',
    name: 'Play Store',
    ariaLabel: 'Google Play Store, coming soon',
  },
};

export function StoreButton({ store, className, tone = 'dark', href }: StoreButtonProps) {
  const copy = storeCopy[store];
  const styles = cn(
    'inline-flex min-w-[280px] cursor-pointer items-center justify-center rounded-[18px] border px-5 py-4 text-center no-underline outline-0 transition-all duration-200 ease-in-out',
    tone === 'dark'
      ? 'border-neutral-400/80 bg-black text-white hover:bg-neutral-900'
      : 'border-white bg-white text-slate-900 hover:bg-transparent hover:text-white',
    className,
  );

  const content = (
    <>
      <span className="h-11 w-11 shrink-0">
        {store === 'app-store' ? (
          <AppStoreIcon className="h-11 w-11" />
        ) : (
          <GooglePlayIcon className="h-11 w-11" />
        )}
      </span>
      <span className="ml-4 flex flex-col items-start leading-none">
        <span className="mb-1 text-sm leading-5">{copy.caption}</span>
        <span className="text-3xl font-semibold">{copy.name}</span>
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles} aria-label={copy.ariaLabel}>
        {content}
      </Link>
    );
  }

  return (
    <span className={styles} aria-label={copy.ariaLabel}>
      {content}
    </span>
  );
}
