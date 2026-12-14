"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  RotateCcw,
} from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Button,
  Card,
  Input,
  PageHeader,
  SearchInput,
  Select,
  Table,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { useJobs } from "@/hooks/useJobs";
import { usePayments } from "@/hooks/usePayments";
import { useUsers } from "@/hooks/useUsers";
import { formatPhone } from "@/lib/utils";
import { USER_ROLE_LABELS } from "@/types/user";

export type ReportCategory =
  | "customers"
  | "jobs"
  | "technicians"
  | "staff"
  | "payments"
  | "users";

export interface ReportRow {
  [column: string]: string | number;
}

const PAGE_SIZE = 20;

const REPORT_CATEGORIES: {
  value: ReportCategory;
  label: string;
  description: string;
}[] = [
  {
    value: "customers",
    label: "Customers",
    description: "Customer accounts, contact details, status, and registration dates.",
  },
  {
    value: "jobs",
    label: "Jobs",
    description: "Service bookings, job statuses, parties, and creation dates.",
  },
  {
    value: "technicians",
    label: "Technicians",
    description: "Technician accounts, account status, and registration dates.",
  },
  {
    value: "staff",
    label: "Staff",
    description: "Staff and admin accounts, roles, account status, and registration dates.",
  },
  {
    value: "payments",
    label: "Payments",
    description: "Payment records, providers/references, amounts, and statuses.",
  },
  {
    value: "users",
    label: "All Users",
    description: "All system user accounts across customers, technicians, and staff.",
  },
];

function formatReportDate(value: string | Date | undefined | null): string {
  if (!value) return "N/A";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "N/A";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function withinDateRange(
  dateValue: string | Date | undefined | null,
  dateFrom: string,
  dateTo: string,
): boolean {
  if (!dateFrom && !dateTo) return true;
  if (!dateValue) return false;
  const ts = new Date(dateValue).getTime();
  if (Number.isNaN(ts)) return false;
  if (dateFrom && ts < new Date(`${dateFrom}T00:00:00`).getTime()) return false;
  if (dateTo && ts > new Date(`${dateTo}T23:59:59.999`).getTime()) return false;
  return true;
}

function matchesExpectedRole(
  rawRole: unknown,
  roleLabel: string,
  category: ReportCategory,
): boolean {
  if (category === "users") return true;
  const normalizedRole = String(rawRole ?? "").toUpperCase();
  const normalizedLabel = roleLabel.toUpperCase();

  if (category === "customers") {
    return normalizedRole === "CUSTOMER" || normalizedLabel === "CUSTOMER";
  }
  if (category === "technicians") {
    return normalizedRole === "TECHNICIAN" || normalizedLabel === "TECHNICIAN";
  }
  if (category === "staff") {
    return (
      normalizedRole !== "CUSTOMER" &&
      normalizedRole !== "TECHNICIAN" &&
      normalizedLabel !== "CUSTOMER" &&
      normalizedLabel !== "TECHNICIAN"
    );
  }
  return true;
}

function exportToExcel(
  filenameBase: string,
  sheetName: string,
  columns: string[],
  rows: ReportRow[],
) {
  const orderedRows = rows.map((row) => {
    const obj: Record<string, string | number> = {};
    for (const col of columns) {
      obj[col] = row[col] ?? "";
    }
    return obj;
  });

  const worksheet = XLSX.utils.json_to_sheet(orderedRows, { header: columns });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${filenameBase}.xlsx`);
}

function exportToPdf(
  filenameBase: string,
  title: string,
  columns: string[],
  rows: ReportRow[],
) {
  const doc = new jsPDF({
    orientation: columns.length > 5 ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });

  doc.setFontSize(14);
  doc.text(`Fundi Admin - ${title}`, 40, 40);

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(
    `Generated: ${new Date().toLocaleString()} | Total Records: ${rows.length}`,
    40,
    56,
  );
  doc.setTextColor(0);

  autoTable(doc, {
    startY: 70,
    head: [columns],
    body: rows.map((row) => columns.map((col) => String(row[col] ?? ""))),
    styles: { fontSize: 8, cellPadding: 5 },
    headStyles: { fillColor: [234, 88, 12] },
  });

  doc.save(`${filenameBase}.pdf`);
}

export function ReportsView() {
  const [category, setCategory] = useState<ReportCategory>("customers");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [category, search, dateFrom, dateTo]);

  const trimmedSearch = search.trim() || undefined;

  const isUserCategory =
    category === "customers" ||
    category === "technicians" ||
    category === "staff" ||
    category === "users";

  const userRole =
    category === "customers"
      ? "CUSTOMER"
      : category === "technicians"
        ? "TECHNICIAN"
        : undefined;

  const usersQuery = useUsers(
    {
      role: userRole,
      search: trimmedSearch,
      page: 1,
      pageSize: 100,
    },
    isUserCategory,
  );

  const jobsQuery = useJobs({
    search: trimmedSearch,
    page: 1,
    pageSize: 100,
  });

  const paymentsQuery = usePayments(
    {
      search: trimmedSearch,
      page: 1,
    },
    category === "payments",
  );

  const activeCategoryMeta =
    REPORT_CATEGORIES.find((c) => c.value === category) ?? REPORT_CATEGORIES[0];

  const {
    columns,
    allRows,
    paginatedRows,
    totalPages,
    totalAmount,
    isLoading,
    isError,
    errorMessage,
  } = useMemo<{
    columns: string[];
    allRows: ReportRow[];
    paginatedRows: ReportRow[];
    totalPages: number;
    totalAmount: number | null;
    isLoading: boolean;
    isError: boolean;
    errorMessage?: string;
  }>(() => {
    let cols: string[] = [];
    let mapped: ReportRow[] = [];
    let amountSum: number | null = null;
    let loading = false;
    let errored = false;
    let errMsg: string | undefined;

    if (isUserCategory) {
      const items = usersQuery.data?.items ?? [];
      const filtered = items.filter((u) => {
        const roleLabel =
          USER_ROLE_LABELS[u.role as keyof typeof USER_ROLE_LABELS] ?? u.role;
        return (
          matchesExpectedRole(u.role, roleLabel, category) &&
          withinDateRange(u.createdAt, dateFrom, dateTo)
        );
      });

      cols = ["#", "Name", "Phone", "Email", "Role", "Status", "Joined"];
      mapped = filtered.map((u, index) => ({
        "#": index + 1,
        Name: u.name,
        Phone: formatPhone(u.phone) || "No phone",
        Email: u.email ?? "No email",
        Role:
          USER_ROLE_LABELS[u.role as keyof typeof USER_ROLE_LABELS] ?? u.role,
        Status: u.status,
        Joined: formatReportDate(u.createdAt),
      }));

      loading = usersQuery.isLoading;
      errored = usersQuery.isError;
      errMsg = usersQuery.error?.message;
    } else if (category === "jobs") {
      const items = jobsQuery.data?.items ?? [];
      const filtered = items.filter((job) => {
        const rec = job as unknown as Record<string, unknown>;
        const created = (rec.createdAt ?? rec.scheduledAt) as
          | string
          | undefined;
        return withinDateRange(created, dateFrom, dateTo);
      });

      cols = [
        "#",
        "Job ID",
        "Service / Title",
        "Customer",
        "Technician",
        "Status",
        "Date",
      ];

      mapped = filtered.map((job, index) => {
        const rec = job as unknown as Record<string, unknown>;
        const customerObj = rec.customer as Record<string, unknown> | undefined;
        const techObj = rec.technician as Record<string, unknown> | undefined;

        return {
          "#": index + 1,
          "Job ID": String(rec.code ?? rec.reference ?? job.id),
          "Service / Title": String(
            rec.title ?? rec.serviceName ?? rec.categoryName ?? "Service Job",
          ),
          Customer: String(
            rec.customerName ?? customerObj?.name ?? "N/A",
          ),
          Technician: String(
            rec.technicianName ?? techObj?.name ?? "Unassigned",
          ),
          Status: String(rec.status ?? "N/A"),
          Date: formatReportDate(
            (rec.createdAt ?? rec.scheduledAt) as string | undefined,
          ),
        };
      });

      loading = jobsQuery.isLoading;
      errored = jobsQuery.isError;
      errMsg = jobsQuery.error?.message;
    } else {
      const rawList = paymentsQuery.data;
      const paymentItems = Array.isArray(rawList)
        ? rawList
        : (rawList?.data ?? []);

      const filtered = paymentItems.filter((p) => {
        const rec = p as unknown as Record<string, unknown>;
        return withinDateRange(
          rec.createdAt as string | undefined,
          dateFrom,
          dateTo,
        );
      });

      let sum = 0;
      cols = [
        "#",
        "Payment ID",
        "Reference",
        "Provider / Method",
        "Amount",
        "Status",
        "Date",
      ];

      mapped = filtered.map((p, index) => {
        const rec = p as unknown as Record<string, unknown>;
        const rawAmount = Number(
          rec.amount ?? rec.totalAmount ?? rec.amountRwf ?? 0,
        );
        if (Number.isFinite(rawAmount)) {
          sum += rawAmount;
        }

        return {
          "#": index + 1,
          "Payment ID": String(p.id ?? rec.code ?? ""),
          Reference: String(
            rec.reference ?? rec.transactionId ?? rec.jobId ?? "N/A",
          ),
          "Provider / Method": String(
            rec.provider ?? rec.method ?? rec.channel ?? "N/A",
          ),
          Amount: Number.isFinite(rawAmount) ? rawAmount.toLocaleString() : "N/A",
          Status: String(rec.status ?? "N/A"),
          Date: formatReportDate(rec.createdAt as string | undefined),
        };
      });

      amountSum = sum;
      loading = paymentsQuery.isLoading;
      errored = paymentsQuery.isError;
      errMsg = paymentsQuery.error?.message;
    }

    const pages = Math.max(1, Math.ceil(mapped.length / PAGE_SIZE));
    const safePage = Math.min(page, pages);
    const startIdx = (safePage - 1) * PAGE_SIZE;
    const slice = mapped.slice(startIdx, startIdx + PAGE_SIZE);

    return {
      columns: cols,
      allRows: mapped,
      paginatedRows: slice,
      totalPages: pages,
      totalAmount: amountSum,
      isLoading: loading,
      isError: errored,
      errorMessage: errMsg,
    };
  }, [
    category,
    dateFrom,
    dateTo,
    isUserCategory,
    jobsQuery.data,
    jobsQuery.error?.message,
    jobsQuery.isError,
    jobsQuery.isLoading,
    page,
    paymentsQuery.data,
    paymentsQuery.error?.message,
    paymentsQuery.isError,
    paymentsQuery.isLoading,
    usersQuery.data?.items,
    usersQuery.error?.message,
    usersQuery.isError,
    usersQuery.isLoading,
  ]);

  const handleResetFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const getFileBaseName = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    return `fundi-${category}-report-${stamp}`;
  };

  return (
    <>
      <PageHeader
        title="Reports"
        description={activeCategoryMeta.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={allRows.length === 0 || isLoading}
              onClick={() =>
                exportToExcel(
                  getFileBaseName(),
                  activeCategoryMeta.label,
                  columns,
                  allRows,
                )
              }
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export Excel (.xlsx)
            </Button>
            <Button
              type="button"
              disabled={allRows.length === 0 || isLoading}
              onClick={() =>
                exportToPdf(
                  getFileBaseName(),
                  `${activeCategoryMeta.label} Report`,
                  columns,
                  allRows,
                )
              }
            >
              <FileText className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        }
      />

      {/* Filters Bar */}
      <Card className="mb-6 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div>
            <label
              htmlFor="report-category"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Report Type
            </label>
            <Select
              id="report-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ReportCategory)}
            >
              {REPORT_CATEGORIES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="xl:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Search
            </label>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={`Search ${activeCategoryMeta.label.toLowerCase()}...`}
            />
          </div>

          <div>
            <label
              htmlFor="report-date-from"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              From Date
            </label>
            <Input
              id="report-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="report-date-to"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              To Date
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="report-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                title="Reset filters"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Preview Table */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 font-medium text-slate-900">
            <span>{activeCategoryMeta.label} Report Preview</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
            {totalAmount !== null && allRows.length > 0 && (
              <span className="text-slate-700">
                Total Amount:{" "}
                <strong className="tabular-nums text-slate-900">
                  {totalAmount.toLocaleString()}
                </strong>
              </span>
            )}
            <span>
              {allRows.length} {allRows.length === 1 ? "record" : "records"}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading {activeCategoryMeta.label.toLowerCase()} report...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-sm text-red-600">
            Failed to load report: {errorMessage || "Unknown error"}
          </div>
        ) : allRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No records match the selected filters.
          </div>
        ) : (
          <>
            <Table stickyFirstColumn>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <Th key={col} className={col === "#" ? "w-12" : undefined}>
                      {col}
                    </Th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row, index) => (
                  <Tr key={`${page}-${index}`}>
                    {columns.map((col) => (
                      <Td
                        key={col}
                        className={
                          col === "#"
                            ? "text-xs text-slate-400"
                            : "whitespace-nowrap text-slate-700"
                        }
                      >
                        {row[col]}
                      </Td>
                    ))}
                  </Tr>
                ))}
              </tbody>
            </Table>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
                <span>
                  Page <strong className="text-slate-900">{page}</strong> of{" "}
                  <strong className="text-slate-900">{totalPages}</strong> (
                  {PAGE_SIZE} per page)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </>
  );
}

