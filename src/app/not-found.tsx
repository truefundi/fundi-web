import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 text-center text-zinc-400">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-500">
        404 · Not Found
      </p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-zinc-200 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-full border border-brand-500 bg-transparent px-6 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-brand-400 hover:bg-brand-500/10 hover:text-brand-400"
      >
        Back to home
      </Link>
    </div>
  );
}
