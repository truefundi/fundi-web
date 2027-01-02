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
    ariaLabel: 'Google Play Store, coming soon',
  },
};

export function StoreButton({ store, className, tone = 'dark', href }: StoreButtonProps) {
  const copy = storeCopy[store];
  const styles = cn(
    'group inline-flex min-w-[205px] cursor-pointer items-center justify-center rounded-full border px-5 py-3 text-left no-underline outline-0 transition-all duration-200',
    tone === 'dark'
      ? 'border-white/15 bg-zinc-950/90 text-zinc-200 backdrop-blur-md hover:border-brand-500/70 hover:bg-brand-500/10'
      : 'border-slate-300 bg-white text-slate-900 hover:border-brand-500 hover:bg-brand-50',
    className,
  );

  const content = (
    <>
      <span className="h-7 w-7 shrink-0">
        {store === 'app-store' ? (
          <AppStoreIcon className="h-7 w-7" />
        ) : (
          <GooglePlayIcon className="h-7 w-7" />
        )}
      </span>
      <span className="ml-3 flex flex-col items-start leading-tight">
        <span className="text-[10px] font-medium uppercase tracking-[0.12em] opacity-70">
          {copy.caption}
        </span>
        <span className="text-[15px] font-semibold tracking-tight">
          {copy.name}
        </span>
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
