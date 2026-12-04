'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Ban, CheckCircle2, ExternalLink, MessageSquareText, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader, EmptyState, ErrorState, Spinner } from '@/components/ui';
import {
  useJobChatActions,
  useJobChatMessages,
  useJobChatRoom,
} from '@/hooks/useJobChats';
import { formatDate } from '@/lib/utils';
import type { JobChatMessage, JobChatRole } from '@/types/job-chat';

function displayRole(role: JobChatRole): string {
  return role === 'CUSTOMER' ? 'Customer' : role === 'TECHNICIAN' ? 'Technician' : role === 'ADMIN' ? 'Fundi admin' : 'System';
}

export function JobChatDetailView({ id }: { id: string }) {
  const [draft, setDraft] = useState('');
  const [reason, setReason] = useState('');
  const roomQuery = useJobChatRoom(id);
  const messagesQuery = useJobChatMessages(id);
  const actions = useJobChatActions(id);
  const room = roomQuery.data;
  const messages = useMemo(
    () => [...(messagesQuery.data?.items ?? [])].reverse(),
    [messagesQuery.data?.items],
  );
  const actionError = [
    actions.sendMessage.error,
    actions.setDisabled.error,
    actions.setMemberBlocked.error,
    actions.setMessageBlocked.error,
    actions.deleteMessage.error,
  ].find((error) => error instanceof Error);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    actions.sendMessage.mutate(text, {
      onSuccess: () => setDraft(''),
    });
  };

  const setRoomDisabled = () => {
    if (!room) return;
    actions.setDisabled.mutate({
      disabled: room.status === 'ACTIVE',
      ...(room.status === 'ACTIVE' && reason.trim() ? { reason: reason.trim() } : {}),
    });
    setReason('');
  };

  const toggleMember = (userId: string, blocked: boolean) => {
    actions.setMemberBlocked.mutate({
      userId,
      blocked,
      ...(blocked && reason.trim() ? { reason: reason.trim() } : {}),
    });
    setReason('');
  };

  const toggleMessage = (messageId: string, blocked: boolean) => {
    actions.setMessageBlocked.mutate({
      messageId,
      blocked,
      ...(blocked && reason.trim() ? { reason: reason.trim() } : {}),
    });
    setReason('');
  };

  const deleteMessage = (messageId: string) => {
    if (!window.confirm('Permanently remove this message and its attachment?')) return;
    actions.deleteMessage.mutate(messageId);
  };

  const busy =
    actions.sendMessage.isPending ||
    actions.setDisabled.isPending ||
    actions.setMemberBlocked.isPending ||
    actions.setMessageBlocked.isPending ||
    actions.deleteMessage.isPending;

  if (roomQuery.isLoading) {
    return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  }
  if (roomQuery.isError || !room) {
    return (
      <Card>
        <ErrorState message={roomQuery.error?.message ?? 'Could not load this job chat.'} onRetry={() => void roomQuery.refetch()} />
      </Card>
    );
  }

  return (
    <>
      <Link href="/admin/job-chats" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Live job chats
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {room.job.customer.fullName} &amp; {room.job.technician?.fullName ?? 'Unassigned technician'}
            </h1>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{room.status}</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {room.job.service ?? 'Service'} · Job {room.jobId.slice(0, 8)} · Updated {formatDate(room.updatedAt)}
          </p>
        </div>
        <Link href={`/admin/jobs/${room.jobId}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Open job <ExternalLink className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Job conversation" description="Messages and work status are refreshed automatically." />
          <CardBody>
            {messagesQuery.isError ? (
              <ErrorState message={messagesQuery.error.message} onRetry={() => void messagesQuery.refetch()} />
            ) : messagesQuery.isLoading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : messages.length === 0 ? (
              <EmptyState icon={MessageSquareText} title="No messages yet" description="Messages will appear when the participants start chatting." />
            ) : (
              <ol className="space-y-4">
                {messages.map((message: JobChatMessage) => (
                  <li key={message.id} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-slate-500">
                        {displayRole(message.senderRole)} · {formatDate(message.createdAt)}
                        {message.isBlocked ? ' · Blocked' : ''}
                        {message.isTombstone ? ' · Deleted' : ''}
                      </p>
                      <div className="flex gap-2">
                        {!message.isTombstone && (
                          <button
                            type="button"
                            onClick={() => toggleMessage(message.id, !message.isBlocked)}
                            disabled={busy}
                            className="text-xs font-medium text-amber-700 hover:underline disabled:opacity-50"
                          >
                            {message.isBlocked ? 'Unblock message' : 'Block message'}
                          </button>
                        )}
                        {!message.isTombstone && (
                          <button
                            type="button"
                            onClick={() => deleteMessage(message.id)}
                            disabled={busy}
                            aria-label="Permanently delete message"
                            className="text-rose-700 hover:text-rose-900 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden />
                          </button>
                        )}
                      </div>
                    </div>
                    {message.text ? <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">{message.text}</p> : null}
                    {message.fileName ? <p className="mt-2 text-xs text-slate-500">{message.type}: {message.fileName}</p> : null}
                    {message.downloadUrl ? (
                      <a href={message.downloadUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-xs font-medium text-brand-600 hover:underline">
                        View attachment
                      </a>
                    ) : null}
                    {message.blockReason ? <p className="mt-2 text-xs text-amber-700">Reason: {message.blockReason}</p> : null}
                  </li>
                ))}
              </ol>
            )}

            <form onSubmit={send} className="mt-6 flex gap-2 border-t border-slate-100 pt-4">
              <label className="sr-only" htmlFor="admin-chat-message">Message</label>
              <input
                id="admin-chat-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={4000}
                placeholder="Send an administrative message"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <button type="submit" disabled={busy || !draft.trim()} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                Send
              </button>
            </form>
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Job progress" />
            <CardBody>
              <dl className="divide-y divide-slate-100 text-sm">
                {[
                  ['Job status', room.job.status],
                  ['Work status', room.job.workStatus.replaceAll('_', ' ')],
                  ['Service', room.job.service ?? '—'],
                  ['Description', room.job.description],
                  ['On hold reason', room.job.workStatusReason ?? '—'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="max-w-[65%] text-right font-medium text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Participants & moderation" description={room.disabledReason ? `Room reason: ${room.disabledReason}` : undefined} />
            <CardBody className="space-y-3">
              {room.members.map((member) => {
                const name = member.role === 'CUSTOMER'
                  ? room.job.customer.fullName
                  : room.job.technician?.fullName ?? 'Technician';
                return (
                  <div key={member.userId} className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-medium text-slate-800">{name}</span>
                      {member.blockedAt ? <Ban className="h-4 w-4 text-rose-600" aria-label="Blocked" /> : <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Active" />}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMember(member.userId, !member.blockedAt)}
                      disabled={busy}
                      className="text-xs font-medium text-brand-700 hover:underline disabled:opacity-50"
                    >
                      {member.blockedAt ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                );
              })}
              <label className="block pt-2 text-xs font-medium text-slate-600" htmlFor="moderation-reason">Moderation reason (optional)</label>
              <input
                id="moderation-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={1000}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              <button
                type="button"
                onClick={setRoomDisabled}
                disabled={busy || room.status === 'COMPLETED'}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {room.status === 'DISABLED' ? 'Re-enable chat room' : room.status === 'COMPLETED' ? 'Job chat completed' : 'Disable chat room'}
              </button>
            </CardBody>
          </Card>
        </div>
      </div>
      {actionError ? (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {actionError.message}
        </p>
      ) : null}
    </>
  );
}
