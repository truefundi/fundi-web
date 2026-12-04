'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageSquareText } from 'lucide-react';
import { Avatar, Card, EmptyState, ErrorState, PageHeader, SearchInput } from '@/components/ui';
import { useJobChatRooms } from '@/hooks/useJobChats';
import { formatDate } from '@/lib/utils';
import type { JobChatRoom } from '@/types/job-chat';

export function JobChatsView() {
  const [search, setSearch] = useState('');
  const { data: rooms, isLoading, isError, error, refetch } = useJobChatRooms();
  const query = search.trim().toLowerCase();
  const visibleRooms = useMemo(
    () =>
      (rooms ?? []).filter((room) =>
        [
          room.job.customer.fullName,
          room.job.technician?.fullName ?? '',
          room.job.service ?? '',
          room.job.description,
          room.jobId,
        ].some((value) => value.toLowerCase().includes(query)),
      ),
    [query, rooms],
  );

  return (
    <>
      <PageHeader
        title="Live job chats"
        description="Review job progress and moderate customer-technician chat rooms."
      />
      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search people, service, or job ID" />
      </div>
      <Card className="overflow-hidden">
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : isLoading || !rooms ? (
          <ul className="divide-y divide-slate-100" aria-label="Loading job chats">
            {Array.from({ length: 5 }, (_, index) => (
              <li key={index} className="flex items-center gap-4 px-6 py-5">
                <span className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
                <span className="h-4 w-64 animate-pulse rounded bg-slate-200" />
              </li>
            ))}
          </ul>
        ) : visibleRooms.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="No job chats found"
            description={query ? 'Try another search.' : 'Chat rooms appear after a technician accepts a job.'}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleRooms.map((room: JobChatRoom) => (
              <li key={room.id}>
                <Link
                  href={`/admin/job-chats/${room.id}`}
                  className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50"
                >
                  <Avatar name={room.job.customer.fullName} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold text-slate-900">{room.job.customer.fullName}</p>
                      <span className="text-xs text-slate-400">with</span>
                      <p className="text-sm font-medium text-slate-700">{room.job.technician?.fullName ?? 'Unassigned technician'}</p>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{room.status}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      {room.job.service ?? 'Service'} · {room.job.description}
                    </p>
                  </div>
                  <div className="hidden text-right text-xs text-slate-500 sm:block">
                    <p>Job {room.jobId.slice(0, 8)}</p>
                    <p className="mt-1">Updated {formatDate(room.updatedAt)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
