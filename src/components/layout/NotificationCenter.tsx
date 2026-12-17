'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, BriefcaseBusiness, CheckCheck, MessageSquareText } from 'lucide-react';
import { useToast } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import {
  useAdminNotifications,
  useAdminUnreadNotificationCount,
  useMarkAdminNotificationRead,
  useMarkAllAdminNotificationsRead,
} from '@/hooks/useNotifications';
import type { AdminNotification } from '@/lib/api/endpoints/notifications';
import { formatDate } from '@/lib/utils';

const EMPTY_NOTIFICATIONS: AdminNotification[] = [];

function formatSentDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return formatDate(isoDate);

  const timePart = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

  return `${formatDate(isoDate)} · ${timePart}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringData(data: AdminNotification['data'], key: string): string | null {
  if (!isRecord(data)) return null;
  const value = data[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function notificationTarget(notification: AdminNotification): string | null {
  const conversationId = stringData(notification.data, 'conversationId');
  const jobId = stringData(notification.data, 'jobId');
  if (conversationId && jobId) {
    return `/admin/chats?search=${encodeURIComponent(jobId)}`;
  }
  if (jobId) return `/admin/jobs/${jobId}`;
  if (conversationId) return '/admin/chats';

  if (
    stringData(notification.data, 'claimId') ||
    stringData(notification.data, 'transactionId') ||
    stringData(notification.data, 'bookingPaymentId')
  ) {
    return '/admin/payments';
  }

  return null;
}

export function NotificationCenter() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const seenIdsRef = useRef<Set<string> | null>(null);
  const { user } = useAuth();
  const isAuthenticated = Boolean(user);
  const notificationsQuery = useAdminNotifications({ enabled: isAuthenticated });
  const unreadCountQuery = useAdminUnreadNotificationCount({ enabled: isAuthenticated });
  const markRead = useMarkAdminNotificationRead();
  const markAllRead = useMarkAllAdminNotificationsRead();
  const items = notificationsQuery.data?.items ?? EMPTY_NOTIFICATIONS;
  const unreadCount = unreadCountQuery.data?.count ?? 0;

  useEffect(() => {
    if (!notificationsQuery.data) return;

    const seenIds = seenIdsRef.current;
    if (!seenIds) {
      seenIdsRef.current = new Set(items.map((item) => item.id));
      return;
    }

    const newItems = items.filter((item) => !seenIds.has(item.id));
    const recentIds = [...seenIds, ...items.map((item) => item.id)].slice(-100);
    seenIdsRef.current = new Set(recentIds);

    if (newItems.length === 1) {
      const notification = newItems[0];
      toast(`${notification.title}: ${notification.body.slice(0, 100)}`);
    } else if (newItems.length > 1) {
      toast(`${newItems.length} new admin notifications`);
    }
  }, [items, notificationsQuery.data, toast]);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const handleNotificationClick = async (
    notification: AdminNotification,
  ) => {
    try {
      if (!notification.readAt) {
        await markRead.mutateAsync(notification.id);
      }
      setOpen(false);
      const target = notificationTarget(notification);
      if (target) router.push(target);
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : 'Could not mark the notification as read.',
        'error',
      );
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead.mutateAsync();
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : 'Could not mark notifications as read.',
        'error',
      );
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="admin-notifications-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="h-5 w-5" aria-hidden />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-none text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          id="admin-notifications-panel"
          role="dialog"
          aria-label="Admin notifications"
          className="absolute right-0 top-full z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">
                Job messages and activity updates
              </p>
            </div>
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || markAllRead.isPending}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden />
              Mark all read
            </button>
          </header>

          {notificationsQuery.isLoading ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              Loading notifications…
            </p>
          ) : notificationsQuery.isError ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-red-700">
                {notificationsQuery.error instanceof Error ? notificationsQuery.error.message : 'Failed to load notifications.'}
              </p>
              <button
                type="button"
                onClick={() => void notificationsQuery.refetch()}
                className="mt-2 text-xs font-semibold text-brand-600 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              You’re all caught up.
            </p>
          ) : (
            <ul className="max-h-[min(28rem,70vh)] overflow-y-auto divide-y divide-slate-100">
              {items.map((notification) => {
                const isMessage =
                  notification.type === 'CONVERSATION_MESSAGE';
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => void handleNotificationClick(notification)}
                      className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        notification.readAt ? 'bg-white' : 'bg-amber-50/60'
                      }`}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        {isMessage ? (
                          <MessageSquareText className="h-4 w-4" aria-hidden />
                        ) : (
                          <BriefcaseBusiness className="h-4 w-4" aria-hidden />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {notification.title}
                          </span>
                          {!notification.readAt && (
                            <span
                              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500"
                              aria-label="Unread"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 block line-clamp-2 text-xs text-slate-600">
                          {notification.body}
                        </span>
                        <time
                          dateTime={notification.createdAt}
                          title={new Date(notification.createdAt).toLocaleString()}
                          className="mt-1 block text-[11px] text-slate-400 tabular-nums"
                        >
                          {formatSentDateTime(notification.createdAt)}
                        </time>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}