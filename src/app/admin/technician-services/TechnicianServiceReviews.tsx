'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Download, FileText, X } from 'lucide-react';
import { Card, EmptyState, ErrorState, PageHeader, SearchInput } from '@/components/ui';
import { useReviewTechnicianService, useTechnicianServiceReviews } from '@/hooks/useTechnicianServices';
import { technicianDocumentsApi } from '@/lib/api';
import { formatDate, formatPhone } from '@/lib/utils';
import { useToast } from '@/components/ui';
import type { TechnicianServiceStatus } from '@/lib/api/endpoints/technician-services';

const STATUSES: TechnicianServiceStatus[] = ['PENDING', 'APPROVED', 'REJECTED'];

export function TechnicianServiceReviews() {
  const [status, setStatus] = useState<TechnicianServiceStatus>('PENDING');
  const [search, setSearch] = useState('');
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [downloading, setDownloading] = useState<string | null>(null);
  const query = useTechnicianServiceReviews(status);
  const review = useReviewTechnicianService(status);
  const toast = useToast();
  const term = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      (query.data ?? []).filter((row) =>
        [
          row.technician.fullName,
          row.technician.phoneNumber,
          row.category?.name ?? row.customName ?? '',
        ].some((value) => value.toLowerCase().includes(term)),
      ),
    [query.data, term],
  );

  const download = async (documentId: string, fileName: string) => {
    setDownloading(documentId);
    try {
      const blob = await technicianDocumentsApi.download(documentId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not download the certificate.', 'error');
    } finally {
      setDownloading(null);
    }
  };

  const decide = (serviceId: string, decision: 'APPROVED' | 'REJECTED') => {
    const reason = reasons[serviceId]?.trim();
    if (decision === 'REJECTED' && !reason) {
      toast('Add a reason before rejecting this service.', 'error');
      return;
    }
    review.mutate(
      { serviceId, decision, ...(reason ? { reason } : {}) },
      {
        onSuccess: () => toast(decision === 'APPROVED' ? 'Service approved.' : 'Service rejected.'),
        onError: (error) => toast(error instanceof Error ? error.message : 'Could not review this service.', 'error'),
      },
    );
  };

  return (
    <>
      <PageHeader
        title="Technician service reviews"
        description="Review certificates and approve additional services before technicians can receive those jobs."
      />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Service review status">
        {STATUSES.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            onClick={() => setStatus(value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${status === value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-600'}`}
          >
            {value === 'PENDING' ? 'Pending review' : value[0] + value.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search technician or service" />
      </div>
      {query.isError ? (
        <Card><ErrorState message={query.error.message} onRetry={() => void query.refetch()} /></Card>
      ) : query.isLoading ? (
        <div className="space-y-3" aria-label="Loading service reviews">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-xl bg-slate-100" />)}
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileText}
            title="No service requests found"
            description={term ? 'Try another search.' : `There are no ${status.toLowerCase()} service requests.`}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const name = row.category?.name ?? row.customName ?? 'Unspecified service';
            const pending = row.status === 'PENDING';
            return (
              <Card key={row.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">{name}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      <Link href={`/admin/technicians/${row.technician.id}`} className="font-medium text-brand-700 hover:underline">
                        {row.technician.fullName}
                      </Link>
                      {' · '}{formatPhone(row.technician.phoneNumber)} · {row.yearsOfExperience} years experience
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Submitted {formatDate(row.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : row.status === 'REJECTED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                    {row.status}
                  </span>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Certificates for this service</h3>
                  {row.certificates.length === 0 ? (
                    <p className="mt-2 text-sm text-rose-700">No certificate is linked to this service.</p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {row.certificates.map((certificate) => (
                        <li key={certificate.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                          <span className="text-slate-700">
                            {certificate.title} · {certificate.status}
                            {certificate.reused ? ' · reused from another service' : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => void download(certificate.id, `${certificate.title}-${certificate.id}`)}
                            disabled={downloading === certificate.id}
                            className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline disabled:opacity-50"
                          >
                            <Download className="h-4 w-4" aria-hidden />
                            {downloading === certificate.id ? 'Downloading…' : 'Download'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {row.reviewNote ? <p className="mt-3 text-sm text-rose-700">Previous note: {row.reviewNote}</p> : null}
                {pending ? (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <label className="block text-xs font-medium text-slate-600" htmlFor={`service-reason-${row.id}`}>
                      Rejection reason (required only to reject)
                    </label>
                    <textarea
                      id={`service-reason-${row.id}`}
                      value={reasons[row.id] ?? ''}
                      onChange={(event) => setReasons((current) => ({ ...current, [row.id]: event.target.value }))}
                      maxLength={1000}
                      rows={2}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => decide(row.id, 'REJECTED')}
                        disabled={review.isPending}
                        className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <X className="h-4 w-4" aria-hidden /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => decide(row.id, 'APPROVED')}
                        disabled={review.isPending || row.certificates.length === 0 || row.certificates.every((certificate) => certificate.status === 'DENIED')}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Check className="h-4 w-4" aria-hidden /> Approve
                      </button>
                    </div>
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
