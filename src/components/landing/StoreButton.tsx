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
    caption: 'Get it on',
    name: 'Google Play',
    ariaLabel: 'Google Play, coming soon',
  },
};

export function StoreButton({ store, className, tone = 'dark', href }: StoreButtonProps) {
  const copy = storeCopy[store];
  const styles = cn(
    'inline-flex items-center justify-center rounded-full border-2 px-6 py-2.5 text-center no-underline outline-0 transition-all duration-200 ease-in-out',
        tone === 'dark'
          ? 'border-black bg-black text-white hover:bg-white hover:text-black'
          : 'border-white bg-white text-slate-900 hover:bg-transparent hover:text-white',
    className,
  );

  const content = (
    <>
      <span className="h-6 w-6 shrink-0">
        {store === 'app-store' ? (
          <AppStoreIcon className="h-6 w-6" />
        ) : (
          <GooglePlayIcon className="h-6 w-6" />
        )}
      </span>
      <span className="ml-4 flex flex-col items-start leading-none">
        <span className="mb-1 text-xs leading-4">{copy.caption}</span>
        <span className="font-semibold">{copy.name}</span>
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
