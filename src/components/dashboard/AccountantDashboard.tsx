"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileSpreadsheet,
  RefreshCw,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  usePayments,
  usePaymentClaims,
  usePaymentSummary,
  useReviewPaymentClaim,
} from "@/hooks/usePayments";
import { useJobs } from "@/hooks/useJobs";

type ClaimFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

function formatRwf(amount: number): string {
  return `${Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString()} RWF`;
}

function formatShortDate(value: unknown): string {
  if (!value) return "N/A";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

function extractAmount(rec: Record<string, unknown>): number {
  for (const val of [
    rec.amount,
    rec.totalAmount,
    rec.amountRwf,
    rec.bookingAmount,
    rec.price,
  ]) {
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) return num;
  }
  const fallback = Number(rec.amount ?? rec.totalAmount ?? 0);
  return Number.isFinite(fallback) ? fallback : 0;
}

function getErrorMessage(err: unknown): string | null {
  if (!err) return null;
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message;
  if (typeof err === "object" && "message" in err) {
    return String((err as { message?: unknown }).message ?? "Request failed.");
  }
  return "Request failed.";
}

function badgeClass(status: string): string {
  const s = status.toUpperCase();
  if (["COMPLETED", "PAID", "VALID", "APPROVED", "SETTLED"].includes(s)) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (["PENDING", "REVIEWING", "IN_PROGRESS", "OPEN", "RESUMED"].includes(s)) {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (["REJECTED", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"].includes(s)) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    headers.map(esc).join(","),
    ...rows.map((r) => headers.map((h) => esc(r[h])).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AccountantDashboard() {
  const paymentsQuery = usePayments({ page: 1 }, true);
  const claimsQuery = usePaymentClaims(undefined, true);
  const summaryQuery = usePaymentSummary({});
  const jobsQuery = useJobs({ page: 1, pageSize: 25 });
  const reviewClaimMutation = useReviewPaymentClaim();

  const [claimFilter, setClaimFilter] = useState<ClaimFilter>("PENDING");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const queryErrors = useMemo(() => {
    const list: { label: string; message: string }[] = [];
    for (const [label, err] of [
      ["Payments", paymentsQuery.error],
      ["Claims", claimsQuery.error],
      ["Summary", summaryQuery.error],
      ["Jobs", jobsQuery.error],
    ] as const) {
      const msg = getErrorMessage(err);
      if (msg) list.push({ label, message: msg });
    }
    return list;
  }, [claimsQuery.error, jobsQuery.error, paymentsQuery.error, summaryQuery.error]);

  const paymentItems = useMemo(() => {
    const raw = paymentsQuery.data;
    return Array.isArray(raw) ? raw : raw?.data ?? [];
  }, [paymentsQuery.data]);

  const claimItems = useMemo(
    () => (Array.isArray(claimsQuery.data) ? claimsQuery.data : []),
    [claimsQuery.data],
  );

  const jobItems = useMemo(() => jobsQuery.data?.items ?? [], [jobsQuery.data?.items]);

  const filteredClaims = useMemo(() => {
    if (claimFilter === "ALL") return claimItems;
    return claimItems.filter(
      (c) => String(c.status ?? "").toUpperCase() === claimFilter,
    );
  }, [claimFilter, claimItems]);

  const summary = useMemo(() => {
    let volume = 0;
    let settledVolume = 0;
    let settledCount = 0;

    for (const p of paymentItems) {
      const amt = extractAmount(p as unknown as Record<string, unknown>);
      volume += amt;
      const st = String(p.status ?? "").toUpperCase();
      if (["COMPLETED", "PAID", "VALID", "SETTLED"].includes(st)) {
        settledCount += 1;
        settledVolume += amt;
      }
    }

    let pendingClaims = 0;
    let pendingAmount = 0;
    for (const c of claimItems) {
      if (String(c.status ?? "").toUpperCase() === "PENDING") {
        pendingClaims += 1;
        pendingAmount += extractAmount(c as unknown as Record<string, unknown>);
      }
    }

    const reconcilableJobs = jobItems.filter((j) =>
      ["COMPLETED", "IN_PROGRESS", "OPEN"].includes(
        String((j as unknown as Record<string, unknown>).status ?? "").toUpperCase(),
      ),
    );
    const completedJobs = reconcilableJobs.filter(
      (j) =>
        String((j as unknown as Record<string, unknown>).status ?? "").toUpperCase() ===
        "COMPLETED",
    );

    const summaryRec = (summaryQuery.data ?? {}) as Record<string, unknown>;
    const summaryTotal = Number(summaryRec.totalAmount ?? summaryRec.bookingAmount ?? NaN);

    return {
      totalVolume: Number.isFinite(summaryTotal) ? summaryTotal : volume,
      paymentsCount: paymentItems.length,
      settledCount,
      settledVolume,
      pendingClaims,
      pendingAmount,
      reconcilableJobsCount: reconcilableJobs.length,
      completedJobsCount: completedJobs.length,
      actionItems: pendingClaims + Math.max(0, completedJobs.length - settledCount),
      reconciliationRows: reconcilableJobs.slice(0, 6),
    };
  }, [claimItems, jobItems, paymentItems, summaryQuery.data]);

  async function onReview(claimId: string, status: "APPROVED" | "REJECTED") {
    setFeedback(null);
    setReviewingId(claimId);
    try {
      await reviewClaimMutation.mutateAsync({
        claimId,
        status,
        ...(reviewNote.trim() ? { reviewNote: reviewNote.trim() } : {}),
      });
      setReviewNote("");
      setFeedback({ type: "success", text: `Claim ${claimId.slice(0, 8)} ${status}.` });
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) || "Review failed." });
    } finally {
      setReviewingId(null);
    }
  }

  function onRefresh() {
    setFeedback(null);
    void Promise.all([
      paymentsQuery.refetch(),
      claimsQuery.refetch(),
      summaryQuery.refetch(),
      jobsQuery.refetch(),
    ]);
  }

  function onExport() {
    downloadCsv(
      "fundi-payments.csv",
      paymentItems.map((p, i) => {
        const rec = p as unknown as Record<string, unknown>;
        return {
          "#": i + 1,
          reference: String(rec.reference ?? rec.transactionId ?? p.id ?? ""),
          amount_rwf: Math.round(extractAmount(rec)),
          status: String(p.status ?? ""),
          date: formatShortDate(rec.paidAt ?? rec.createdAt),
        };
      }),
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">
            ACCOUNTANT
          </span>
          <span className="text-xs text-slate-600">
            Payments, claims & job reconciliation
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={onExport}
            disabled={!paymentItems.length}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-700" />
            CSV
          </button>
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CreditCard className="h-3.5 w-3.5 text-emerald-700" />
            Payments
          </Link>
          <Link
            href="/admin/jobs"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BriefcaseBusiness className="h-3.5 w-3.5 text-sky-700" />
            Jobs
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Reports
          </Link>
        </div>
      </div>

      {queryErrors.length > 0 && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              {queryErrors.map((e) => (
                <div key={e.label}>
                  <strong>{e.label}:</strong> {e.message}
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded border border-amber-300 bg-white px-2 py-0.5 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* KPIs */}
      <section className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Volume</span>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {paymentsQuery.isLoading ? "..." : formatRwf(summary.totalVolume)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {summary.paymentsCount} payments
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-teal-600 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Settled</span>
            <CheckCircle2 className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {paymentsQuery.isLoading ? "..." : summary.settledCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {formatRwf(summary.settledVolume)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Pending Claims</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {claimsQuery.isLoading ? "..." : summary.pendingClaims}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {formatRwf(summary.pendingAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-sky-600 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Jobs Scope</span>
            <BriefcaseBusiness className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {jobsQuery.isLoading ? "..." : summary.reconcilableJobsCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {summary.completedJobsCount} completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>Needs Check</span>
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
            {summary.actionItems}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Claims & payouts
          </p>
        </div>
      </section>

      {/* Claims & Payments */}
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Payment Claims
            </h3>
            <div className="flex items-center gap-1">
              {([ "ALL", "APPROVED", "PENDING","REJECTED"] as ClaimFilter[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setClaimFilter(tab)}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      claimFilter === tab
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2">
            <input
              type="text"
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Optional review note..."
              aria-label="Review note"
              className="h-7 w-full rounded border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {claimsQuery.isLoading ? (
            <div className="p-5 text-center text-xs text-slate-500">
              Loading...
            </div>
          ) : !filteredClaims.length ? (
            <div className="p-5 text-center text-xs text-slate-500">
              No claims.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Ref</th>
                    <th className="px-4 py-2">Amount</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClaims.slice(0, 6).map((c, idx) => {
                    const rec = c as unknown as Record<string, unknown>;
                    const st = String(c.status ?? "").toUpperCase();
                    const amt = extractAmount(rec);
                    const busy = reviewingId === c.id;
                    return (
                      <tr key={String(c.id ?? idx)} className="hover:bg-slate-50/60">
                        <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-900">
                          {String(rec.reference ?? c.id?.slice(0, 8) ?? "N/A")}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 tabular-nums">
                          {amt > 0 ? formatRwf(amt) : "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass(st)}`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">
                          {st === "PENDING" && c.id ? (
                            <div className="inline-flex gap-1">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void onReview(c.id!, "APPROVED")}
                                className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <Check className="h-3 w-3" />
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void onReview(c.id!, "REJECTED")}
                                className="inline-flex items-center gap-0.5 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                              >
                                <X className="h-3 w-3" />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Payments
            </h3>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {paymentsQuery.isLoading ? (
            <div className="p-5 text-center text-xs text-slate-500">
              Loading...
            </div>
          ) : !paymentItems.length ? (
            <div className="p-5 text-center text-xs text-slate-500">
              No payments.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Ref</th>
                    <th className="px-4 py-2">Amount</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paymentItems.slice(0, 6).map((p, idx) => {
                    const rec = p as unknown as Record<string, unknown>;
                    const st = String(p.status ?? "N/A");
                    return (
                      <tr key={String(p.id ?? idx)} className="hover:bg-slate-50/60">
                        <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-900">
                          {String(
                            rec.reference ??
                              rec.transactionId ??
                              (p.id ? String(p.id).slice(0, 8) : "N/A"),
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 tabular-nums font-medium text-slate-900">
                          {formatRwf(extractAmount(rec))}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass(st)}`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                          {formatShortDate(rec.paidAt ?? rec.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Jobs Cross-Check */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Jobs Cross-Check
          </h3>
          <Link
            href="/admin/jobs"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            All <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {jobsQuery.isLoading ? (
          <div className="p-5 text-center text-xs text-slate-500">
            Loading...
          </div>
        ) : !summary.reconciliationRows.length ? (
          <div className="p-5 text-center text-xs text-slate-500">
            No jobs.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">Job</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Updated</th>
                  <th className="px-4 py-2 text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.reconciliationRows.map((job, idx) => {
                  const rec = job as unknown as Record<string, unknown>;
                  const id = String(rec.id ?? "");
                  const st = String(rec.status ?? "N/A");
                  return (
                    <tr key={id || idx} className="hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-900">
                        {String(rec.reference ?? rec.title ?? (id ? id.slice(0, 8) : "N/A"))}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass(st)}`}
                        >
                          {st}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                        {formatShortDate(rec.updatedAt ?? rec.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-right">
                        {id ? (
                          <Link
                            href={`/admin/jobs/${id}`}
                            className="font-semibold text-emerald-700 hover:text-emerald-800"
                          >
                            Open
                          </Link>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}