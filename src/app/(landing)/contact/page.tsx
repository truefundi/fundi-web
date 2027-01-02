'use client';

import { useState, type FormEvent } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const isFormComplete = Boolean(
    name.trim() && email.trim() && phone.trim() && message.trim(),
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subject = `[TapFundi Contact] Message from ${name.trim() || 'Website Visitor'}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${phone.trim()}`,
      '',
      '--- Message ---',
      message.trim(),
    ].join('\n');

    setSent(true);
    window.location.href = `mailto:tapfundi@gmail.com?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-black px-4 pb-16 pt-28 text-zinc-400 sm:px-6 sm:pb-20 sm:pt-32 lg:px-8">
      {/* Subtle primary-blue studio glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-brand-500/10 blur-[140px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left: Sculptural staggered editorial headline */}
          <div className="lg:col-span-6">
            <h1 className="select-none font-light uppercase tracking-[-0.03em] text-zinc-300">
              <span className="block text-5xl leading-[0.98] sm:text-7xl xl:text-[84px]">
                LET&apos;S
              </span>
              <span className="mt-1 block pl-10 text-5xl leading-[0.98] sm:pl-20 sm:text-7xl xl:text-[84px]">
                GET IN
              </span>
              <span className="mt-1 block text-5xl leading-[0.98] sm:text-7xl xl:text-[84px]">
                TOUCH
              </span>
            </h1>
          </div>

          {/* Right: Minimalist underline-only form + direct contact details */}
          <div className="lg:col-span-6 lg:pl-8">
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="space-y-8"
            >
              {/* Full Name */}
              <div className="border-b border-white/15 pb-2.5 transition-colors focus-within:border-brand-400">
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500"
                >
                  Full Name <span className="!text-white">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  autoComplete="off"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (sent) setSent(false);
                  }}
                  placeholder="Enter your full name"
                  className="w-full bg-transparent text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6">
                <div className="border-b border-white/15 pb-2.5 transition-colors focus-within:border-brand-400">
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500"
                  >
                    Email <span className="!text-white">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="off"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (sent) setSent(false);
                    }}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
                  />
                </div>

                <div className="border-b border-white/15 pb-2.5 transition-colors focus-within:border-brand-400">
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500"
                  >
                    Phone <span className="!text-white">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    autoComplete="off"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (sent) setSent(false);
                    }}
                    placeholder="+250 ..."
                    className="w-full bg-transparent text-sm text-zinc-200 outline-none placeholder:text-zinc-600"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="border-b border-white/15 pb-2.5 transition-colors focus-within:border-brand-400">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500"
                >
                  Message <span className="!text-white">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={2}
                  autoComplete="off"
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (sent) setSent(false);
                  }}
                  placeholder="Write your message..."
                  className="w-full resize-none bg-transparent text-sm leading-relaxed text-zinc-200 outline-none placeholder:text-zinc-600"
                />
              </div>

              {/* Submit button */}
              <div className="flex items-center justify-between pt-2">
                {sent ? (
                  <p className="text-xs text-brand-400">
                    Opening your email client to send your message...
                  </p>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className={
                    isFormComplete
                      ? 'rounded-full border border-brand-500 bg-brand-500 px-8 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-500/20 transition-all duration-200 hover:bg-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500'
                      : 'rounded-full border border-white/15 bg-white/[0.04] px-8 py-2.5 text-sm font-medium text-zinc-500 transition-all duration-200 hover:border-white/25 hover:text-zinc-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/30'
                  }
                >
                  Send
                </button>
              </div>
            </form>

            {/* Bottom-right direct contact details */}
            <div className="mt-14 grid grid-cols-1 gap-8 border-t border-white/10 pt-8 text-xs sm:grid-cols-2">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-300">
                  Email Us
                </p>
                <p className="text-zinc-500">General Inquiries</p>
                <a
                  href="mailto:tapfundi@gmail.com"
                  className="inline-block text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
                >
                  tapfundi@gmail.com
                </a>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-300">
                  Direct Support
                </p>
                <p className="text-zinc-500">Available Mon – Sun</p>
                <a
                  href="tel:+250796591452"
                  className="inline-block text-zinc-400 underline decoration-zinc-600 underline-offset-4 transition-colors hover:text-brand-400 hover:no-underline"
                >
                  +250 796 591 452
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
