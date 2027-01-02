import Link from 'next/link';
import { FooterParticleDate } from './FooterParticleDate';
import { Logo } from './Logo';

const exploreLinks = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'For workers', href: '/for-workers' },
  { label: 'Get App', href: '/download' },
];

const supportLinks = [
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
  { label: 'Community guidelines', href: '/community-guidelines' },
  { label: 'Provider agreement', href: '/provider-agreement' },
];

const legalLinks = [
  { label: 'Terms and conditions', href: '/terms' },
  { label: 'Privacy policy', href: '/privacy' },
  { label: 'Booking & payment', href: '/booking-payment-policy' },
  { label: 'Cancellation & refund', href: '/cancellation-refund-policy' },
  { label: 'Cookies policy', href: '/cookies-policy' },
];

const socialLinks = [
  { label: 'WhatsApp', href: 'https://wa.me/250796591452', icon: 'bi-whatsapp' },
  { label: 'Facebook', href: 'https://facebook.com/tapfundi', icon: 'bi-facebook' },
  { label: 'Instagram', href: 'https://instagram.com/tapfundi', icon: 'bi-instagram' },
  { label: 'TikTok', href: 'https://tiktok.com/@tapfundi', icon: 'bi-tiktok' },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-black text-zinc-400">
      <div
        aria-hidden
        className="relative z-10 h-px w-full bg-gradient-to-r from-transparent via-brand-500 to-transparent"
      />

      <div className="relative overflow-hidden">
        {/* Particle "JAN 2027" emerging from the lower half of the footer links to the bottom */}
        <FooterParticleDate />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-32 pt-14 sm:px-6 sm:pb-44 lg:px-8 lg:pb-52">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo dark />
              <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-400">
                Get verified workers across every service with TapFundi.
              </p>
              <div className="mt-5 flex items-center gap-2.5" aria-label="Social links">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-sm text-zinc-400 transition-colors hover:border-brand-500/60 hover:bg-brand-500/10 hover:text-brand-400"
                  >
                    <i className={`bi ${social.icon} leading-none`} aria-hidden />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Explore
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {exploreLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Support
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {supportLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Legal
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {legalLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div
          suppressHydrationWarning
          className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-zinc-500 sm:px-6 lg:px-8"
        >
          © {new Date().getFullYear()} TapFundi | All rights reserved.
        </div>
      </div>
    </footer>
  );
}
