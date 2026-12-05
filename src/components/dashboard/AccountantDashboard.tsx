"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowUpRight,
  Banknote,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSpreadsheet,
} from "lucide-react";
import { usePayments, usePaymentClaims, usePaymentSummary } from "@/hooks/usePayments";
import { useJobs } from "@/hooks/useJobs";

function formatRwf(amount: number): string {
  return `${Math.round(amount).toLocaleString()} RWF`;
}

function formatShortDate(value: unknown): string {
  if (!value) return "N/A";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function AccountantDashboard() {
  const paymentsQuery = usePayments({ page: 1 }, true);
  const claimsQuery = usePaymentClaims(undefined, true);
  const summaryQuery = usePaymentSummary({});
  const jobsQuery = useJobs({ page: 1, pageSize: 20 });

  const paymentItems = useMemo(() => {
    const raw = paymentsQuery.data;
    if (Array.isArray(raw)) return raw;
    return raw?.data ?? [];
  }, [paymentsQuery.data]);

  const claimItems = useMemo(() => {
    const raw = claimsQuery.data;
    return Array.isArray(raw) ? raw : [];
  }, [claimsQuery.data]);

  const jobItems = useMemo(() => {
    return jobsQuery.data?.items ?? [];
  }, [jobsQuery.data?.items]);

  const metrics = useMemo(() => {
    let volume = 0;
    let completedCount = 0;

    for (const p of paymentItems) {
      const rec = p as unknown as Record<string, unknown>;
      const amt = Number(rec.amount ?? rec.totalAmount ?? rec.amountRwf ?? 0);
      if (Number.isFinite(amt)) volume += amt;

      const status = String(rec.status ?? "").toUpperCase();
      if (status === "COMPLETED" || status === "PAID" || status === "VALID") {
        completedCount += 1;
      }
    }

    const pendingClaims = claimItems.filter(
      (c) => String(c.status ?? "").toUpperCase() === "PENDING",
    ).length;

    const reconcilableJobs = jobItems.filter((j) => {
      const rec = j as unknown as Record<string, unknown>;
      const status = String(rec.status ?? "").toUpperCase();
      return status === "COMPLETED" || status === "IN_PROGRESS" || status === "OPEN";
    }).length;

    const summaryRecord = summaryQuery.data as Record<string, unknown> | undefined;
    const summaryVolume = Number(
      summaryRecord?.totalAmount ?? summaryRecord?.bookingAmount ?? NaN,
    );

    return {
      totalVolume: Number.isFinite(summaryVolume) ? summaryVolume : volume,
      paymentsCount: paymentItems.length,
      completedCount,
      pendingClaims,
      reconcilableJobs,
    };
  }, [claimItems, jobItems, paymentItems, summaryQuery.data]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Accountant Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Reconcile booking payments, review payment claims, and verify job statuses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <CreditCard className="h-3.5 w-3.5" />
            Manage Payments
          </Link>
          <Link
            href="/admin/jobs"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <BriefcaseBusiness className="h-3.5 w-3.5" />
            Jobs Reconciliation
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Financial Reports
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section
        aria-label="Accountant key metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Recorded Payment Volume</span>
            <Banknote className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {paymentsQuery.isLoading ? "..." : formatRwf(metrics.totalVolume)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {metrics.paymentsCount} recent payment entries
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Payment Claims</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {claimsQuery.isLoading ? "..." : metrics.pendingClaims}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Awaiting accountant verification
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Settled / Valid Payments</span>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {paymentsQuery.isLoading ? "..." : metrics.completedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Completed, paid, or valid transactions
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Jobs for Reconciliation</span>
            <BriefcaseBusiness className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {jobsQuery.isLoading ? "..." : metrics.reconcilableJobs}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active or completed bookings to cross-check
          </p>
        </div>
      </section>

      {/* Recent Payments & Pending Claims */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Recent Payments
              </h3>
              <p className="text-xs text-slate-500">
                Latest transactions for ledger review
              </p>
            </div>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {paymentsQuery.isLoading ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Loading payments...
            </div>
          ) : paymentItems.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No payment records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Reference</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paymentItems.slice(0, 8).map((p, idx) => {
                    const rec = p as unknown as Record<string, unknown>;
                    const amt = Number(
                      rec.amount ?? rec.totalAmount ?? rec.amountRwf ?? 0,
                    );
                    return (
                      <tr key={String(p.id ?? idx)}>
                        <td className="px-4 py-2.5 text-xs text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                          {String(
                            rec.reference ?? rec.transactionId ?? p.id ?? "N/A",
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 tabular-nums">
                          {Number.isFinite(amt) ? formatRwf(amt) : "N/A"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium">
                          {String(rec.status ?? "N/A")}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs text-slate-500">
                          {formatShortDate(rec.createdAt)}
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
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Payment Claims Queue
              </h3>
              <p className="text-xs text-slate-500">
                Claims submitted for review and settlement
              </p>
            </div>
            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Review claims <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {claimsQuery.isLoading ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Loading payment claims...
            </div>
          ) : claimItems.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No payment claims found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Claim ID</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {claimItems.slice(0, 8).map((claim, idx) => {
                    const rec = claim as unknown as Record<string, unknown>;
                    return (
                      <tr key={String(claim.id ?? idx)}>
                        <td className="px-4 py-2.5 text-xs text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-slate-900">
                          {String(claim.id ?? rec.reference ?? "N/A")}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs font-medium">
                          {String(claim.status ?? "N/A")}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs text-slate-500">
                          {formatShortDate(rec.createdAt)}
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
    </div>
  );
}
