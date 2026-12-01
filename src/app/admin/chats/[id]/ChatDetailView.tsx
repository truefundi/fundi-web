'use client';

import { useState } from 'react';
<<<<<<< Updated upstream
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Briefcase, CheckCircle2, Info, LogIn, LogOut, MessagesSquare, Send, XCircle } from 'lucide-react';
import { ConversationStatusBadge } from '@/components/chats/ConversationStatusBadge';
import { Button, Card, CardBody, CardHeader, EmptyState, ErrorState, Spinner, Textarea, useToast } from '@/components/ui';
=======
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Lock,
  LogOut,
  MessagesSquare,
  Send,
  XCircle,
  Tag,
} from 'lucide-react';
import { chatsApi } from '@/lib/api/endpoints/chats';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, ErrorState, Modal, Spinner } from '@/components/ui';
>>>>>>> Stashed changes
import { useChat, useJoinChat, useLeaveChat, useSendChatMessage } from '@/hooks/useChats';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import type { ChatMessage, ChatOffer, Conversation } from '@/types/chat';
import Link from 'next/link';
import { ConversationStatusBadge } from '@/components/chats/ConversationStatusBadge';


const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const MAX_OFFERS_PER_SIDE = 3;
const MAX_TOTAL_OFFERS = 6;
const MAX_OFFER_AMOUNT = 2_000_000_000;
const MAX_OFFER_NOTE_LENGTH = 500;

const CHAT_LIFECYCLE_STEPS = [
  { key: 'accepted', label: 'Request Accepted' },
  { key: 'agreed', label: 'Price Agreed' },
  { key: 'started', label: 'Start Job' },
  { key: 'finished', label: 'Finish Job' },
] as const;

function getChatStepIndex(chat: Conversation): number {
  if (chat.status === 'closed') return 3;
  if (['IN_PROGRESS', 'ON_HOLD', 'COMPLETED'].includes(chat.workStatus ?? '')) {
    return 2;
  }
  if (chat.status === 'agreed') return 1;
  if (chat.status === 'negotiating') return 0;
  return -1;
}

function getChatProgressMessage(chat: Conversation): string | null {
  if (chat.status === 'closed') return 'Job completed.';
  switch (chat.workStatus) {
    case 'PENDING':
      return chat.status === 'agreed'
        ? 'Price agreed. Waiting for the technician to set off.'
        : null;
    case 'HEADING_TO_LOCATION':
      return 'The technician is on the way.';
    case 'ARRIVED':
      return 'The technician has arrived.';
    case 'IN_PROGRESS':
      return 'The technician is working on the job.';
    case 'ON_HOLD':
      return 'The work is on hold.';
    case 'COMPLETED':
      return 'The technician marked the work finished. Waiting for customer confirmation.';
    default:
      return null;
  }
}

function ChatProgressHeader({ chat }: { chat: Conversation }) {
  const completedIdx = getChatStepIndex(chat);
  const isClosed = chat.status === 'closed';
  const progressMessage = getChatProgressMessage(chat);

  return (
    <div className="border-b border-slate-100 px-6 py-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHAT_LIFECYCLE_STEPS.map((step, idx) => {
          const done = idx <= completedIdx;
          const current = idx === completedIdx + 1 && !isClosed;
          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div className="flex w-full items-center">
                <div
                  className={cn(
                    'h-0.5 flex-1',
                    idx === 0 ? 'bg-transparent' : done ? 'bg-emerald-500' : 'bg-slate-200',
                  )}
                />
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    done
                      ? 'bg-emerald-500 text-white'
                      : current
                        ? 'border-2 border-amber-500 bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-400',
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : idx + 1}
                </span>
                <div
                  className={cn(
                    'h-0.5 flex-1',
                    idx === CHAT_LIFECYCLE_STEPS.length - 1
                      ? 'bg-transparent'
                      : idx < completedIdx
                        ? 'bg-emerald-500'
                        : 'bg-slate-200',
                  )}
                />
              </div>
              <span
                className={cn(
                  'mt-1.5 text-xs font-medium',
                  done ? 'text-slate-900' : current ? 'text-amber-700' : 'text-slate-400',
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {progressMessage && (
        <p
          className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-600"
          role="status"
          aria-live="polite"
          data-testid="chat-work-progress-status"
        >
          {progressMessage}
        </p>
      )}

      {isClosed && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900">
          <Lock className="h-4 w-4 shrink-0 text-amber-700" aria-hidden />
          <span>This job is complete. The chat is now read-only.</span>
        </div>
      )}
    </div>
  );
}

<<<<<<< Updated upstream
=======
function detectTopicMismatch(chat: Conversation): string | null {
  const service = (chat.service ?? '').toLowerCase();
  const combinedText = `${chat.problem ?? ''} ${chat.messages.map((m) => m.text ?? '').join(' ')}`.toLowerCase();
  if (!service.trim() || !combinedText.trim()) return null;

  const groups: Record<string, string[]> = {
    'Appliance Repair': ['fridge', 'refrigerator', 'washer', 'washing machine', 'oven', 'stove', 'microwave', 'dryer', 'dishwasher', 'ac', 'air conditioner'],
    'Auto / Car Repair': ['car', 'vehicle', 'engine', 'brake', 'transmission', 'tire', 'tyre', 'mechanic', 'exhaust', 'radiator'],
    'Plumbing': ['pipe', 'leak', 'faucet', 'tap', 'drain', 'toilet', 'sink', 'sewer', 'water heater'],
    'Electrical': ['wiring', 'outlet', 'socket', 'breaker', 'fuse', 'voltage', 'lighting', 'switch', 'generator'],
  };

  const serviceGroup = Object.entries(groups).find(([group]) =>
    service.includes(group.toLowerCase()),
  )?.[0];

  const matchedGroups = Object.entries(groups)
    .filter(([, keywords]) => keywords.some((kw) => combinedText.includes(kw)))
    .map(([group]) => group);

  if (matchedGroups.length === 0) return null;
  if (serviceGroup && !matchedGroups.includes(serviceGroup)) {
    return `Service listed as "${chat.service}", but conversation mentions ${matchedGroups.join(', ')}.`;
  }
  return null;
}

>>>>>>> Stashed changes
function BackLink() {
  return (
    <Link href="/admin/chats" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Chats
    </Link>
  );
}

function getCustomerOffersRemaining(chat: Conversation): number {
  let lastTechnicianAcceptance = -1;
  for (let index = chat.messages.length - 1; index >= 0; index -= 1) {
    if (chat.messages[index].text === 'Technician accepted the job request.') {
      lastTechnicianAcceptance = index;
      break;
    }
  }
  const currentRoundOffers = chat.messages
    .slice(lastTechnicianAcceptance + 1)
    .filter((message) => message.offer);
  const customerOfferCount = currentRoundOffers.filter(
    (message) => message.offer?.senderRole === 'customer',
  ).length;
  const totalOfferCount = chat.offerCount ?? currentRoundOffers.length;
  return Math.max(
    0,
    Math.min(
      MAX_OFFERS_PER_SIDE - customerOfferCount,
      MAX_TOTAL_OFFERS - totalOfferCount,
    ),
  );
}

function Message({
  message,
  chat,
  onAcceptOffer,
  onCounterOffer,
  onDeclineOffer,
  canCounter,
  respondingOfferId,
}: {
  message: ChatMessage;
  chat: Conversation;
  onAcceptOffer: (offer: ChatOffer) => void;
  onCounterOffer: (offer: ChatOffer) => void;
  onDeclineOffer: (offer: ChatOffer) => void;
  canCounter: boolean;
  respondingOfferId: string | null;
}) {
  if (message.sender === 'system') {
    return (
      <li className="flex justify-center">
        <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{message.text}</p>
      </li>
    );
  }
  const fromTechnician = message.sender === 'technician';
  const isAdmin = message.sender === 'admin';
  const name =
    message.senderName ??
    (fromTechnician ? chat.technician.name : message.sender === 'customer' ? chat.customer.name : 'Fundi Admin');
  const canRespondToOffer =
    chat.status === 'negotiating' &&
    message.offer?.status === 'PENDING' &&
    message.offer.senderRole === 'technician';
  if (message.offer) {
    return (
      <li className={cn('flex flex-col gap-1', fromTechnician ? 'items-end' : 'items-start')}>
        <span className="text-xs text-slate-500">
          {name} · {time.format(new Date(message.at))}
        </span>
        <div className="w-full max-w-[85%] rounded-xl border border-orange-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">
              {message.offer.senderRole === 'customer'
                ? 'Your price offer'
                : `Price offer from ${name}`}
            </p>
            <Badge tone={message.offer.status === 'PENDING' ? 'warning' : 'neutral'}>
              {message.offer.status === 'ACCEPTED'
                ? 'Agreed'
                : message.offer.status === 'DECLINED'
                  ? 'Denied'
                  : message.offer.status === 'SUPERSEDED'
                    ? 'Countered'
                    : message.offer.status === 'EXPIRED'
                      ? 'Expired'
                      : 'Pending'}
            </Badge>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {message.offer.currency} {message.offer.amount.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500">
            Repair &amp; labour price · paid separately from the booking fee
          </p>
          {message.offer.notes && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
              {message.offer.notes}
            </p>
          )}
          {message.offer.status === 'PENDING' &&
            message.offer.senderRole === 'customer' && (
              <p className="mt-2 text-xs text-slate-500">Waiting for the technician to respond.</p>
            )}
          {canRespondToOffer && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => onAcceptOffer(message.offer!)}
                disabled={respondingOfferId !== null}
                loading={respondingOfferId === message.offer.id}
              >
                Accept
              </Button>
              {canCounter && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onCounterOffer(message.offer!)}
                  disabled={respondingOfferId !== null}
                >
                  Counter
                </Button>
              )}
              <Button
                size="sm"
                variant="danger"
                onClick={() => onDeclineOffer(message.offer!)}
                disabled={respondingOfferId !== null}
                loading={respondingOfferId === message.offer.id}
              >
                Deny
              </Button>
            </div>
          )}
        </div>
      </li>
    );
  }
  return (
    <li className={cn('flex flex-col gap-1', isAdmin ? 'items-center' : fromTechnician ? 'items-end' : 'items-start')}>
      <span className="text-xs text-slate-500">
        {name} · {time.format(new Date(message.at))}
      </span>
      <p
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm',
          isAdmin
            ? 'rounded-b-sm bg-indigo-100 text-indigo-900'
            : fromTechnician
              ? 'rounded-tr-sm bg-brand-500 text-white'
              : 'rounded-tl-sm bg-slate-100 text-slate-800',
        )}
      >
        {message.text}
      </p>
    </li>
  );
}

function Outcome({ chat }: { chat: Conversation }) {
  if ((chat.status === 'agreed' || chat.status === 'closed') && chat.jobId) {
    return (
      <div className="flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" aria-hidden />
        <div className="text-sm">
          <p className="font-semibold text-green-800">
            {chat.status === 'closed' ? 'Job completed' : 'They agreed'}
          </p>
          <Link href={`/admin/jobs/${chat.jobId}`} className="mt-1 inline-flex items-center gap-1 font-medium text-green-700 hover:underline">
            <Briefcase className="h-4 w-4" aria-hidden /> Open job {chat.jobReference}
          </Link>
        </div>
      </div>
    );
  }
  if (chat.status === 'declined') {
    return (
      <div className="flex gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <XCircle className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
        <div className="text-sm">
          <p className="font-semibold text-slate-800">The customer declined</p>
          {chat.declineReason && <p className="mt-0.5 text-slate-600">{chat.declineReason}</p>}
          {chat.nextConversationId && (
            <Link
              href={`/admin/chats/${chat.nextConversationId}`}
              className="mt-1 inline-flex items-center gap-1 font-medium text-brand-600 hover:underline"
            >
              See who they chose instead <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
      <MessagesSquare className="h-5 w-5 shrink-0 text-blue-600" aria-hidden />
      <p className="text-sm text-blue-800">
        <span className="font-semibold">Still negotiating.</span> No job yet.
      </p>
    </div>
  );
}

export function ChatDetailView({ id }: { id: string }) {
<<<<<<< Updated upstream
  const router = useRouter();
  const toast = useToast();
  const [messageText, setMessageText] = useState('');
=======
  const { data: chat, isLoading, isError, error, refetch } = useChat(id, 20_000) as {
    data: Conversation | undefined;
    isLoading: boolean;
    isError: boolean;
    error: (Error & { statusCode?: number }) | null;
    refetch: () => void;
  };
>>>>>>> Stashed changes
  const joinChat = useJoinChat();
  const sendMessage = useSendChatMessage();
<<<<<<< Updated upstream
  const leaveChat = useLeaveChat();
  const { data: chat, isLoading, isError, error, refetch } = useChat(id);

  const submitMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || sendMessage.isPending || leaveChat.isPending) return;
    sendMessage.mutate(
      { id, text },
      {
        onSuccess: () => setMessageText(''),
        onError: (err) => toast(err.message || 'Could not send your message', 'error'),
      },
    );
  };

  const leave = () => {
    leaveChat.mutate(id, {
      onSuccess: () => {
        toast('You left the conversation. The customer and technician can keep chatting.');
        router.push('/admin/chats');
      },
      onError: (err) => toast(err.message || 'Could not leave the conversation', 'error'),
    });
  };

  const join = () => {
    joinChat.mutate(id, {
      onSuccess: () => toast('You joined the conversation. You can now view and message both participants.'),
      onError: (err) => toast(err.message || 'Could not join the conversation', 'error'),
    });
  };
=======
  const [draft, setDraft] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [counterOfferTarget, setCounterOfferTarget] = useState<ChatOffer | null>(null);
  const [offerToAccept, setOfferToAccept] = useState<ChatOffer | null>(null);
  const [offerToDecline, setOfferToDecline] = useState<ChatOffer | null>(null);
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);
  const [respondingOfferId, setRespondingOfferId] = useState<string | null>(null);

  async function handleSendOffer() {
    const amount = Number(offerAmount);
    if (!chat || chat.status !== 'negotiating') {
      setActionError('Price negotiation is no longer active for this job.');
      return;
    }
    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_OFFER_AMOUNT) {
      setActionError(`Enter a whole amount between 1 and ${MAX_OFFER_AMOUNT.toLocaleString()}.`);
      return;
    }
    if (getCustomerOffersRemaining(chat) <= 0) {
      setActionError('You have used all your offers for this negotiation.');
      return;
    }
    if (counterOfferTarget?.amount === amount) {
      setActionError('That is already the amount on the table.');
      return;
    }
    setIsSubmittingOffer(true);
    setActionError(null);
    try {
      await chatsApi.sendPriceOffer(chat.id, amount, offerNotes);
      setOfferAmount('');
      setOfferNotes('');
      setCounterOfferTarget(null);
      setShowOfferForm(false);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to send offer.');
    } finally {
      setIsSubmittingOffer(false);
    }
  }
>>>>>>> Stashed changes

  if (isLoading) {
    return (
      <>
        <BackLink />
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      </>
    );
  }

  if (isError || !chat) {
    const notFound = (error as { statusCode?: number } | null)?.statusCode === 404;
    return (
      <>
        <BackLink />
        <Card>
          {notFound ? (
            <EmptyState icon={MessagesSquare} title="Conversation not found" description="It may have been removed." />
          ) : (
            <ErrorState message={error?.message} onRetry={() => refetch()} />
          )}
        </Card>
      </>
    );
  }

<<<<<<< Updated upstream
  return (
    <>
      <BackLink />
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {chat.customer.name} &amp; {chat.technician.name}
          </h1>
          <ConversationStatusBadge status={chat.status} />
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {chat.service} · Started {formatDate(chat.startedAt)}
        </p>
      </div>

=======
  const isReadOnly = chat.status === 'closed' || !chat.chatRoomId;
  const composerLabel =
    chat.status === 'closed'
      ? 'Chat closed'
      : chat.chatRoomId
        ? 'Message both parties'
        : 'Chat room unavailable';
  const mismatchWarning = detectTopicMismatch(chat);
  const formattedCustomerPhone = formatPhone(chat.customer.phone);
  const customerLabel = formattedCustomerPhone
    ? `${chat.customer.name} · ${formattedCustomerPhone}`
    : chat.customer.name;

  async function handleLeave() {
    if (!chat?.chatRoomId) return;
    setActionError(null);
    try {
      await leaveChat.mutateAsync(chat.chatRoomId);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to leave conversation.');
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (isReadOnly) return;
    const roomId = chat!.chatRoomId;
    if (!roomId) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    setActionError(null);
    try {
      if (!chat!.adminHasJoined) {
        await joinChat.mutateAsync(roomId);
      }
      await sendMessage.mutateAsync({ id: roomId, text: trimmed });
      setDraft('');
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to send admin message.');
    }
  }

  function handleAccept(offer: ChatOffer) {
    setOfferToAccept(offer);
    setActionError(null);
  }

  async function submitAcceptOffer() {
    if (!chat || !offerToAccept) return;
    const offer = offerToAccept;
    setRespondingOfferId(offer.id);
    setActionError(null);
    try {
      await chatsApi.acceptPriceOffer(chat.id, offer.id);
      setOfferToAccept(null);
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not accept offer.');
    } finally {
      setRespondingOfferId(null);
    }
  }

  function handleCounter(offer: ChatOffer) {
    setCounterOfferTarget(offer);
    setOfferAmount('');
    setOfferNotes('');
    setShowOfferForm(true);
    setActionError(null);
  }

  function handleDecline(offer: ChatOffer) {
    setOfferToDecline(offer);
    setConfirmingDecline(false);
    setDeclineReason('');
    setActionError(null);
  }

  async function submitDeclineOffer() {
    if (!chat || !offerToDecline) return;
    const offer = offerToDecline;
    setRespondingOfferId(offer.id);
    setActionError(null);
    try {
      await chatsApi.declinePriceOffer(
        chat.id,
        offer.id,
        declineReason.trim() || undefined,
      );
      setOfferToDecline(null);
      setConfirmingDecline(false);
      setDeclineReason('');
      refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not decline offer.');
    } finally {
      setRespondingOfferId(null);
    }
  }

  const remainingOffers = getCustomerOffersRemaining(chat);
  const pendingOffer = chat.messages
    .slice()
    .reverse()
    .find((message) => message.offer?.status === 'PENDING')?.offer;
  return (
    <>
      <BackLink />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {chat.customer.name} &amp; {chat.technician.name}
            </h1>
            <ConversationStatusBadge status={chat.status} />
            {chat.adminHasJoined && <Badge tone="info">Admin Joined</Badge>}
            {mismatchWarning && <Badge tone="warning">Topic Check</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {chat.service} · Started {formatDate(chat.startedAt)}
          </p>
        </div>

        {chat.adminHasJoined && !isReadOnly && (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLeave}
              disabled={leaveChat.isPending}
            >
              <LogOut className="mr-1.5 h-4 w-4" aria-hidden />
              {leaveChat.isPending ? 'Leaving…' : 'Leave Chat'}
            </Button>
          </div>
        )}
      </div>

      {mismatchWarning && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="font-semibold">Possible Category / Topic Mismatch</p>
            <p className="mt-0.5 text-amber-800">{mismatchWarning}</p>
          </div>
        </div>
      )}

      {!chat.chatRoomId && chat.status !== 'closed' && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          The negotiation is available to review, but its participant chat room is not available for admin replies.
        </div>
      )}

      {chat.workStatus === 'COMPLETED' && chat.status !== 'closed' && chat.jobId && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <span>The technician marked the work finished. Confirm completion for the customer to close the job.</span>
          <Link
            href={`/admin/jobs/${chat.jobId}`}
            className="font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            Review and confirm completion
          </Link>
        </div>
      )}

>>>>>>> Stashed changes
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex min-h-[560px] flex-col lg:col-span-2">
          <CardHeader
            title="Conversation"
<<<<<<< Updated upstream
            description={
              chat.adminHasJoined
                ? 'Your messages are visible to both the customer and technician.'
                : 'Join this conversation to view its messages and participate.'
            }
            action={
              chat.adminHasJoined ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={leave}
                  loading={leaveChat.isPending}
                  disabled={sendMessage.isPending || joinChat.isPending}
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  Leave chat
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={join}
                  loading={joinChat.isPending}
                  disabled={leaveChat.isPending || sendMessage.isPending}
                >
                  <LogIn className="h-4 w-4" aria-hidden />
                  Join chat
                </Button>
              )
            }
          />
          <CardBody>
            {!chat.adminHasJoined ? (
              <p className="flex items-center gap-2 text-sm text-slate-500">
                <Info className="h-4 w-4 shrink-0" aria-hidden />
                You are not a participant yet. Join to view the conversation; leaving later will not affect the customer and technician.
              </p>
            ) : (
              <>
                <ol className="space-y-4">
                  {chat.messages.map((message) => (
                    <Message key={message.id} message={message} chat={chat} />
                  ))}
                </ol>
                <form onSubmit={submitMessage} className="mt-6 space-y-3 border-t border-slate-100 pt-4">
                  <label htmlFor="admin-chat-message" className="sr-only">
                    Message both participants
                  </label>
                  <Textarea
                    id="admin-chat-message"
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Write a message to the customer and technician…"
                    rows={3}
                    disabled={leaveChat.isPending}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">Both participants will see your message.</p>
                    <Button
                      type="submit"
                      size="sm"
                      loading={sendMessage.isPending}
                      disabled={!messageText.trim() || leaveChat.isPending}
                    >
                      <Send className="h-4 w-4" aria-hidden />
                      Send message
                    </Button>
                  </div>
                </form>
              </>
            )}
=======
            description="Messages, offers, and status updates between the customer and technician."
          />
          <ChatProgressHeader chat={chat} />
          {chat.status === 'negotiating' && !pendingOffer && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-3">
              <p className="text-sm text-slate-600">
                {remainingOffers > 0
                  ? `The technician accepted. Send a price offer to continue (${remainingOffers} remaining).`
                  : 'You have used all your offers. Wait for the technician to make another offer.'}
              </p>
              <Button
                type="button"
                onClick={() => {
                  setCounterOfferTarget(null);
                  setOfferAmount('');
                  setOfferNotes('');
                  setShowOfferForm(true);
                  setActionError(null);
                }}
                disabled={remainingOffers <= 0 || isSubmittingOffer}
              >
                <Tag className="mr-1.5 h-4 w-4" aria-hidden />
                Propose price
              </Button>
            </div>
          )}
          <CardBody className="flex flex-1 flex-col justify-between gap-6">
            <div className="flex-1 overflow-y-auto pr-1">
              {chat.messages.length === 0 ? (
                <p className="text-sm text-slate-500">No messages in this conversation yet.</p>
              ) : (
                <ol className="space-y-4">
                  {chat.messages.map((message: ChatMessage) => (
                    <Message
                      key={message.id}
                      message={message}
                      chat={chat}
                      onAcceptOffer={handleAccept}
                      onCounterOffer={handleCounter}
                      onDeclineOffer={handleDecline}
                      canCounter={remainingOffers > 0}
                      respondingOfferId={respondingOfferId}
                    />
                  ))}
                </ol>
              )}
            </div>

            <div className="mt-auto border-t border-slate-100 pt-4">
              <form onSubmit={handleSend}>
                <label htmlFor="admin-chat-reply" className="mb-2 block text-xs font-medium text-slate-600">
                  {composerLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="admin-chat-reply"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={isReadOnly}
                    placeholder={
                      composerLabel === 'Message both parties'
                        ? 'Write a message to customer and technician…'
                        : composerLabel
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isReadOnly || !draft.trim() || sendMessage.isPending || joinChat.isPending}
                  >
                    <Send className="mr-1.5 h-4 w-4" aria-hidden />
                    {sendMessage.isPending ? 'Sending…' : 'Send'}
                  </Button>
                </div>
              </form>
              {actionError && <p className="mt-2 text-xs text-rose-600">{actionError}</p>}
            </div>
>>>>>>> Stashed changes
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Outcome" />
            <CardBody>
              <Outcome chat={chat} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Details" />
            <CardBody>
              <dl className="divide-y divide-slate-100 text-sm">
                {(
                  [
                    ['Problem', chat.problem],
                    ['Customer', `${chat.customer.name} · ${formatPhone(chat.customer.phone)}`],
                    ['Technician', <Link key="t" href={`/admin/technicians/${chat.technician.id}`} className="text-brand-600 hover:text-brand-700">{chat.technician.name}</Link>],
                    ['Messages', chat.messages.filter((m) => m.sender !== 'system').length],
                  ] as [string, React.ReactNode][]
                ).map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        open={showOfferForm}
        onClose={() => {
          setShowOfferForm(false);
          setCounterOfferTarget(null);
          setActionError(null);
        }}
        title={counterOfferTarget ? 'Counter-offer' : 'Propose a price'}
        description={
          counterOfferTarget
            ? `Current offer: ${counterOfferTarget.currency} ${counterOfferTarget.amount.toLocaleString()}. Your counter replaces it.`
            : 'This is the repair and labour price, separate from the booking fee.'
        }
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSendOffer();
          }}
        >
          <p className="text-sm text-slate-500">
            You can send {remainingOffers} more offer{remainingOffers === 1 ? '' : 's'}.
          </p>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Amount in {chat.currency ?? 'RWF'}</span>
            <input
              type="number"
              min="1"
              max={MAX_OFFER_AMOUNT}
              step="1"
              value={offerAmount}
              onChange={(event) => {
                setOfferAmount(event.target.value);
                setActionError(null);
              }}
              placeholder={`Amount in ${chat.currency ?? 'RWF'}`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              autoFocus
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            <span>Note (optional, e.g. includes parts)</span>
            <textarea
              value={offerNotes}
              maxLength={MAX_OFFER_NOTE_LENGTH}
              onChange={(event) => {
                setOfferNotes(event.target.value);
                setActionError(null);
              }}
              className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            />
          </label>
          {actionError && <p className="text-sm text-rose-700" role="alert">{actionError}</p>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowOfferForm(false);
                setCounterOfferTarget(null);
                setActionError(null);
              }}
              disabled={isSubmittingOffer}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!offerAmount || isSubmittingOffer} loading={isSubmittingOffer}>
              {counterOfferTarget ? 'Send counter-offer' : 'Send offer'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(offerToAccept)}
        onClose={() => setOfferToAccept(null)}
        title="Agree on this price?"
        description={
          offerToAccept
            ? `${offerToAccept.currency} ${offerToAccept.amount.toLocaleString()} becomes the agreed repair price and confirms the job straight away. The booking fee is separate and is used up. Pulling out is no longer possible after this.`
            : undefined
        }
      >
        {actionError && <p className="mb-3 text-sm text-rose-700" role="alert">{actionError}</p>}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOfferToAccept(null)}
            disabled={respondingOfferId !== null}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void submitAcceptOffer()}
            disabled={!offerToAccept || respondingOfferId !== null}
            loading={Boolean(offerToAccept && respondingOfferId === offerToAccept.id)}
          >
            Agree &amp; confirm
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(offerToDecline)}
        onClose={() => {
          if (respondingOfferId === null) {
            setOfferToDecline(null);
            setConfirmingDecline(false);
          }
        }}
        title="Deny this offer?"
        description={
          confirmingDecline
            ? 'Denying rejects only this offer; the negotiation stays open. Add a reason to help the technician (optional).'
            : remainingOffers > 0
              ? 'Denying rejects only this offer; the negotiation stays open. You can send another offer or counter-offer while you have offers remaining.'
              : 'Denying rejects only this offer; the negotiation stays open. Wait for the technician to make another offer.'
        }
      >
        {confirmingDecline ? (
          <div className="space-y-3">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Reason (optional)</span>
              <textarea
                value={declineReason}
                maxLength={MAX_OFFER_NOTE_LENGTH}
                onChange={(event) => {
                  setDeclineReason(event.target.value);
                  setActionError(null);
                }}
                placeholder="Why is this price not acceptable?"
                className="min-h-20 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </label>
            {actionError && <p className="text-sm text-rose-700" role="alert">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmingDecline(false)}
                disabled={respondingOfferId !== null}
              >
                Back
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => void submitDeclineOffer()}
                disabled={!offerToDecline || respondingOfferId !== null}
                loading={Boolean(offerToDecline && respondingOfferId === offerToDecline.id)}
              >
                Deny
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOfferToDecline(null)}
            >
              Keep negotiating
            </Button>
            {remainingOffers > 0 && offerToDecline && (
              <Button
                type="button"
                onClick={() => {
                  const offer = offerToDecline;
                  setOfferToDecline(null);
                  handleCounter(offer);
                }}
              >
                Counter instead
              </Button>
            )}
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                setConfirmingDecline(true);
                setDeclineReason('');
                setActionError(null);
              }}
            >
              Deny
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
