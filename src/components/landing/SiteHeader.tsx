'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

const primaryNavLinks = [
  { label: 'Services', href: '/services' },
  { label: 'Contact us', href: '/contact' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 -mb-16 border-b transition-all duration-300',
        scrolled || open
          ? 'border-white/10 bg-black/65 shadow-lg shadow-black/30 backdrop-blur-md'
          : 'border-transparent bg-transparent',
      )}
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo (clicking returns to Home) */}
        <Logo dark href="/" />

        {/* Center: Primary navigation links */}
        <nav
          className="hidden items-center gap-2 lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2"
          aria-label="Main"
        >
          {primaryNavLinks.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'rounded-none border-b-2 border-transparent px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-brand-400 text-brand-400 underline decoration-brand-400 decoration-2 underline-offset-8'
                    : 'text-zinc-400 hover:text-zinc-200',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Get App outline button */}
        <div className="hidden items-center lg:flex">
          <Link
            href="/download"
            aria-current={pathname === '/download' ? 'page' : undefined}
            className={cn(
              'rounded-full border border-brand-500 px-5 py-2 text-sm font-medium transition-colors',
              pathname === '/download'
                ? 'bg-brand-500/15 text-brand-400'
                : 'bg-transparent text-zinc-200 hover:border-brand-400 hover:bg-brand-500/10 hover:text-brand-400',
            )}
          >
            Get App
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="rounded-md p-2 text-zinc-400 hover:bg-white/10 hover:text-zinc-200 lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav
          id="mobile-menu"
          className="border-t border-white/10 bg-slate-950/90 px-4 pb-6 pt-2 backdrop-blur-md lg:hidden"
          aria-label="Mobile"
        >
          <ul className="space-y-1">
            {primaryNavLinks.map((link) => {
              const isActive = pathname === link.href;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'block rounded-lg px-3 py-3 text-base font-medium',
                      isActive
                        ? 'text-brand-400'
                        : 'text-zinc-400 hover:text-zinc-200',
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/download"
            onClick={() => setOpen(false)}
            aria-current={pathname === '/download' ? 'page' : undefined}
            className={cn(
              'mt-3 block rounded-full border border-brand-500 px-5 py-2.5 text-center text-sm font-medium transition-colors',
              pathname === '/download'
                ? 'bg-brand-500/15 text-brand-400'
                : 'bg-transparent text-zinc-200 hover:border-brand-400 hover:bg-brand-500/10 hover:text-brand-400',
            )}
          >
            Get App
          </Link>
        </nav>
      )}
    </header>
  );
}
