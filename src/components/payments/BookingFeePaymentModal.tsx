'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  type BookingRequestType,
  type MobilePaymentProvider,
  type PaymentClaimMethod,
} from '@/lib/api/endpoints/payments';
import {
  useInitiatePayment,
  usePaymentProviders,
  usePaymentQuote,
  useSubmitPaymentClaim,
} from '@/hooks/usePayments';
import { cn } from '@/lib/utils';

type CheckoutChannel =
  | 'MTN_MOMO'
  | 'AIRTEL_MONEY'
  | 'CARD'
  | 'CASH'
  | 'DIGITAL_BANKING';

export interface BookingFeePaymentModalProps {
  open: boolean;
  onClose: () => void;
  serviceCategoryId?: string;
  serviceName: string;
  requestType?: BookingRequestType;
  fallbackAmount?: number;
  onSuccess?: () => void;
}

interface ChannelMeta {
  id: CheckoutChannel;
  label: string;
  provider?: MobilePaymentProvider;
  claimMethod: PaymentClaimMethod;
  payCode?: string | null;
  dialTemplate?: (code: string) => string;
  icon: React.ComponentType<{ className?: string }>;
  badgeClass: string;
}

const MTN_PAY_CODE = process.env.NEXT_PUBLIC_MTN_MOMO_PAY_CODE?.trim() || null;
const AIRTEL_PAY_CODE =
  process.env.NEXT_PUBLIC_AIRTEL_MONEY_PAY_CODE?.trim() || null;

const CHANNELS: ChannelMeta[] = [
  {
    id: 'MTN_MOMO',
    label: 'MTN Mobile Money',
    provider: 'MTN',
    claimMethod: 'MTN',
    payCode: MTN_PAY_CODE,
    dialTemplate: (code) => `*182*8*1*${code}#`,
    icon: Smartphone,
    badgeClass: 'bg-amber-400/20 text-amber-700',
  },
  {
    id: 'AIRTEL_MONEY',
    label: 'Airtel Money',
    provider: 'AIRTEL',
    claimMethod: 'AIRTEL',
    payCode: AIRTEL_PAY_CODE,
    dialTemplate: (code) => `*500*2*1*${code}#`,
    icon: Smartphone,
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'CASH',
    label: 'Cash',
    claimMethod: 'MTN',
    icon: Wallet,
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'DIGITAL_BANKING',
    label: 'Digital Banking',
    claimMethod: 'MTN',
    icon: Building2,
    badgeClass: 'bg-sky-100 text-sky-700',
  },
];

function createUuid(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('250') && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+250${digits.slice(1)}`;
  }
  return raw.trim();
}

export function BookingFeePaymentModal({
  open,
  onClose,
  serviceCategoryId,
  serviceName,
  requestType = 'NORMAL',
  fallbackAmount = 3500,
  onSuccess,
}: BookingFeePaymentModalProps) {
  const [selectedChannel, setSelectedChannel] =
    useState<CheckoutChannel>('MTN_MOMO');
  const [phoneInput, setPhoneInput] = useState('');
  const [claimRef, setClaimRef] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createUuid());
  const [copiedCode, setCopiedCode] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const quoteQuery = usePaymentQuote(serviceCategoryId, requestType, open);
  const providersQuery = usePaymentProviders(open);
  const initiateMutation = useInitiatePayment();
  const claimMutation = useSubmitPaymentClaim();

  const amount = quoteQuery.data?.customerTotal ?? fallbackAmount;
  const currency = quoteQuery.data?.currency ?? 'RWF';

  const activeChannel = useMemo(
    () => CHANNELS.find((c) => c.id === selectedChannel) ?? CHANNELS[0],
    [selectedChannel],
  );

  const providerMode = useMemo(() => {
    if (!activeChannel.provider) return 'MANUAL';
    const found = providersQuery.data?.find(
      (p) => p.provider === activeChannel.provider,
    );
    return found?.mode ?? 'MANUAL';
  }, [activeChannel.provider, providersQuery.data]);

  const dialString = useMemo(() => {
    if (!activeChannel.payCode || !activeChannel.dialTemplate) return null;
    return activeChannel.dialTemplate(activeChannel.payCode);
  }, [activeChannel]);

  useEffect(() => {
    if (!open) return;
    setFeedback(null);
    setIdempotencyKey(createUuid());
  }, [open, selectedChannel, serviceCategoryId]);

  if (!open) return null;

  const isMobileMoney =
    selectedChannel === 'MTN_MOMO' || selectedChannel === 'AIRTEL_MONEY';
  const isPhoneValid = /^(07[2389]\d{7}|2507[2389]\d{7}|\+2507[2389]\d{7})$/.test(
    phoneInput.replace(/\s+/g, ''),
  );
  const isSubmitting = initiateMutation.isPending || claimMutation.isPending;

  const handleCopyCode = async () => {
    if (!dialString) return;
    try {
      await navigator.clipboard.writeText(dialString);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setFeedback({
        tone: 'info',
        text: `Dial ${dialString} on your phone to complete payment.`,
      });
    }
  };

  const handleInitiatePush = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!serviceCategoryId) {
      setFeedback({
        tone: 'error',
        text: 'Service category is missing. Select a service before paying.',
      });
      return;
    }

    if (!isPhoneValid) {
      setFeedback({
        tone: 'error',
        text: 'Enter a valid Rwanda mobile number (e.g. 078xxxxxxx).',
      });
      return;
    }

    if (!activeChannel.provider || providerMode === 'MANUAL') {
      setFeedback({
        tone: 'info',
        text: 'Direct push is in manual mode for this channel. Pay using the code below and submit your payment claim.',
      });
      return;
    }

    try {
      const res = await initiateMutation.mutateAsync({
        provider: activeChannel.provider,
        serviceCategoryId,
        requestType,
        phoneNumber: normalizePhone(phoneInput),
        idempotencyKey,
      });
      setFeedback({
        tone: 'success',
        text:
          res.message ||
          `Payment initiated (${res.status}) for ${serviceName}. Confirm the prompt on your phone.`,
      });
      onSuccess?.();
    } catch (err) {
      setFeedback({
        tone: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not initiate mobile payment.',
      });
    }
  };

  const handleSubmitClaim = async () => {
    setFeedback(null);

    if (!serviceCategoryId) {
      setFeedback({
        tone: 'error',
        text: 'Service category is required to submit a payment claim.',
      });
      return;
    }

    const paymentNumber = (
      claimRef ||
      phoneInput ||
      activeChannel.payCode ||
      ''
    ).trim();
    if (!paymentNumber) {
      setFeedback({
        tone: 'error',
        text: 'Enter the phone number or transaction reference you paid from.',
      });
      return;
    }

    try {
      await claimMutation.mutateAsync({
        serviceCategoryId,
        requestType,
        amount,
        paymentMethod: activeChannel.claimMethod,
        paymentNumber: normalizePhone(paymentNumber) || paymentNumber,
      });
      setClaimRef('');
      setFeedback({
        tone: 'success',
        text: 'Payment claim submitted ("I have paid") for admin verification.',
      });
      onSuccess?.();
    } catch (err) {
      setFeedback({
        tone: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not submit payment claim.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Booking fee payment"
    >
      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-[270px_1fr]">
        <aside className="flex flex-col justify-between bg-slate-100/90 p-5">
          <div>
            <h2 className="px-2 text-lg font-bold text-slate-900">
              How would you like to pay?
            </h2>
            <p className="mt-1 px-2 text-xs text-slate-500">
              {serviceName} booking fee
            </p>

            <ul className="mt-4 space-y-1.5">
              {CHANNELS.map((channel) => {
                const Icon = channel.icon;
                const active = channel.id === selectedChannel;
                return (
                  <li key={channel.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedChannel(channel.id)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition',
                        active
                          ? 'bg-slate-200/90 font-semibold text-slate-950'
                          : 'text-slate-700 hover:bg-slate-200/50',
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full',
                            channel.badgeClass,
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>{channel.label}</span>
                      </span>
                      {!active && (
                        <span className="text-xs text-slate-400">&rsaquo;</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-3 text-[11px] text-slate-500">
            Booking fee:{' '}
            <strong className="text-slate-800">
              {amount.toLocaleString()} {currency}
            </strong>
          </div>
        </aside>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {isMobileMoney
                    ? `Option 1: Enter your ${activeChannel.label} phone number`
                    : `${activeChannel.label} — Manual Verification`}
                </h3>
                {isMobileMoney && (
                  <p className="mt-1 text-xs text-slate-500">
                    Booking fee for <strong>{serviceName}</strong>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close payment modal"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isMobileMoney ? (
              <form onSubmit={handleInitiatePush} className="mt-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="ex: 078/9xxxxxxx"
                    className="h-12 flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!isPhoneValid || isSubmitting}
                    className={cn(
                      'h-12 shrink-0 rounded-xl px-6 text-sm font-semibold transition',
                      isPhoneValid && !isSubmitting
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'cursor-not-allowed bg-lime-200 text-slate-500',
                    )}
                  >
                    {initiateMutation.isPending
                      ? 'Processing...'
                      : `Pay ${amount.toLocaleString()} ${currency}`}
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  After you press pay, you will be prompted to submit your Mobile
                  Money PIN on your phone to complete the payment.
                </p>
              </form>
            ) : (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                Complete your {activeChannel.label.toLowerCase()} booking payment
                of{' '}
                <strong>
                  {amount.toLocaleString()} {currency}
                </strong>{' '}
                using the pay code below or submit your reference for admin
                approval.
              </div>
            )}

            <hr className="my-6 border-slate-200" />

            <div>
              <h4 className="text-base font-bold text-slate-900">
                Option 2: Dial this on your phone to pay
              </h4>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100/70 text-sm font-bold text-teal-700">
                    #
                  </span>
                  {dialString && activeChannel.payCode ? (
                    <code className="text-base font-semibold tracking-tight text-slate-900">
                      {dialString.replace(activeChannel.payCode, '')}
                      <span className="bg-lime-200/80 px-0.5 text-slate-950">
                        {activeChannel.payCode}
                      </span>
                      #
                    </code>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      Merchant code not configured yet — enter your payment
                      reference below
                    </span>
                  )}
                </div>

                {dialString ? (
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                ) : null}
              </div>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={claimRef}
                  onChange={(e) => setClaimRef(e.target.value)}
                  placeholder="Number you paid from or MoMo transaction ref"
                  className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSubmitClaim}
                  disabled={isSubmitting}
                  className="h-10 shrink-0 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {claimMutation.isPending ? 'Submitting...' : 'I have paid'}
                </button>
              </div>
            </div>

            {feedback && (
              <div
                className={cn(
                  'mt-4 rounded-xl px-3.5 py-2.5 text-xs font-medium',
                  feedback.tone === 'success' &&
                    'border border-emerald-200 bg-emerald-50 text-emerald-800',
                  feedback.tone === 'error' &&
                    'border border-rose-200 bg-rose-50 text-rose-800',
                  feedback.tone === 'info' &&
                    'border border-sky-200 bg-sky-50 text-sky-800',
                )}
              >
                {feedback.text}
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
            <span>
              Powered by <strong className="text-slate-700">iremboPay</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>Regulated by BNR</span>
            <span className="text-slate-300">|</span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
              PCI DSS COMPLIANT
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}