'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 text-center text-zinc-400">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
        Something went wrong
      </p>
      <h1 className="mt-3 text-2xl font-medium tracking-[-0.02em] text-zinc-200 sm:text-3xl">
        Unable to load this page
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
        {error.message || 'An unexpected error occurred.'}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-7 rounded-full border border-brand-500 bg-transparent px-6 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-brand-400 hover:bg-brand-500/10 hover:text-brand-400"
      >
        Try again
      </button>
    </div>
  );
}
