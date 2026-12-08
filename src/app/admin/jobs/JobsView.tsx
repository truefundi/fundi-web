"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Layers,
  Plus,
  ShieldAlert,
  Wrench,
  XCircle,
} from "lucide-react";
import { JobFormDialog } from "@/components/jobs/JobFormDialog";
import { JobStatusBadge, UrgencyBadge } from "@/components/jobs/JobStatusBadge";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  StatCard,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { DEFAULT_PAGE_SIZE } from "@/config/pagination";
import { useJobStats, useJobs, usePrefetchJob } from "@/hooks/useJobs";
import { useServices } from "@/hooks/useServices";
import { useDebouncedSearch, useUrlFilters } from "@/hooks/useUrlFilters";
import type { JobQuery } from "@/types/api";
import { cn, formatRelative } from "@/lib/utils";
import {
  JOB_GROUPS,
  JOB_GROUP_LABEL,
  URGENCIES,
  type JobGroup,
  type Urgency,
} from "@/types/job";

const FILTER_KEYS = [
  "search",
  "group",
  "serviceCategoryId",
  "priority",
  "sortBy",
  "sortOrder",
] as const;

export function JobsView() {
  const router = useRouter();
  const prefetchJob = usePrefetchJob();
  const [formOpen, setFormOpen] = useState(false);
  const { data: services } = useServices();
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useDebouncedSearch(values.search ?? "", (value) =>
    setParams({ search: value })
  );

  const group = values.group as JobGroup | undefined;
  const service = values.serviceCategoryId;
  const urgency = values.priority as Urgency | undefined;

  const { data, isLoading, isError, error, refetch, isFetching } = useJobs({
    search: values.search,
    group,
    serviceCategoryId: service,
    priority: urgency,
    sortBy: values.sortBy as JobQuery["sortBy"],
    sortOrder: values.sortOrder as JobQuery["sortOrder"],
    page,
    pageSize: DEFAULT_PAGE_SIZE,
  });

  const stats = useJobStats();
  const allJobsQuery = useJobs({ page: 1, pageSize: 1 });
  const cancelledQuery = useJobs({ group: "cancelled" as JobGroup, page: 1, pageSize: 1 });

  const activePage = data?.page ?? page;
  const activePageSize = data?.pageSize ?? DEFAULT_PAGE_SIZE;

  const hasFilters = Boolean(values.search || group || service || urgency);

  const allCount: number | string =
    typeof allJobsQuery.data?.total === "number" ? allJobsQuery.data.total : "—";

  const activeCount: number | string =
    typeof stats.data?.active === "number" ? stats.data.active : "—";

  const completedCount: number | string =
    typeof stats.data?.completed === "number" ? stats.data.completed : "—";

  const disputedCount: number | string =
    typeof stats.data?.openDisputes === "number" ? stats.data.openDisputes : "—";

  const cancelledCount: number | string =
    typeof cancelledQuery.data?.total === "number" ? cancelledQuery.data.total : "—";

  const isGroupSelected = (targetGroup?: JobGroup) => {
    if (!targetGroup) return !group;
    return group === targetGroup;
  };

  const handleSelectGroup = (targetGroup?: JobGroup) => {
    if (!targetGroup) {
      setParams({ group: undefined });
      return;
    }
    setParams({ group: group === targetGroup ? undefined : targetGroup });
  };

  const summaryCards = [
    {
      key: "all",
      label: "All jobs",
      value: allCount,
      icon: Layers,
      loading: allJobsQuery.isLoading,
      hint: "All jobs across every status",
      groupValue: undefined as JobGroup | undefined,
    },
    {
      key: "active",
      label: "Active jobs",
      value: activeCount,
      icon: Wrench,
      loading: stats.isLoading,
      hint: "Open, assigned and paused jobs",
      groupValue: "in_progress" as JobGroup,
    },
    {
      key: "completed",
      label: "Completed jobs",
      value: completedCount,
      icon: CheckCircle2,
      loading: stats.isLoading,
      hint: "Completed jobs",
      groupValue: "completed" as JobGroup,
    },
    {
      key: "disputed",
      label: "Disputed jobs",
      value: disputedCount,
      icon: ShieldAlert,
      loading: stats.isLoading,
      hint: "Unresolved disputes",
      groupValue: "disputed" as JobGroup,
    },
    {
      key: "cancelled",
      label: "Cancelled jobs",
      value: cancelledCount,
      icon: XCircle,
      loading: cancelledQuery.isLoading,
      hint: "Cancelled requests",
      groupValue: "cancelled" as JobGroup,
    },
  ];

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Oversee every job from request to rating."
        actions={
          <Button
            onClick={() => setFormOpen(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium"
          >
            <Plus className="h-4 w-4" aria-hidden /> New job
          </Button>
        }
      />

      {/* Responsive summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {summaryCards.map((card) => {
          const active = isGroupSelected(card.groupValue);

          return (
            <button
              key={card.key}
              type="button"
              onClick={() => handleSelectGroup(card.groupValue)}
              className={cn(
                "text-left rounded-xl transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
                active && "ring-2 ring-orange-500 rounded-xl"
              )}
            >
              <StatCard
                label={card.label}
                value={card.value}
                icon={card.icon}
                loading={card.loading}
                hint={card.hint}
              />
            </button>
          );
        })}
      </div>

      <div className="mb-4 space-y-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by reference, problem, customer or technician"
        />

        {/* 5 dropdowns in one row on desktop */}
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          <Select
            value={service ?? ""}
            onChange={(e) =>
              setParams({ serviceCategoryId: e.target.value || undefined })
            }
            aria-label="Filter by service"
          >
            <option value="">All services</option>
            {(services ?? []).map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>

          <Select
            value={group ?? ""}
            onChange={(e) => setParams({ group: e.target.value || undefined })}
            aria-label="Filter jobs by group"
          >
            <option value="">All jobs</option>
            {JOB_GROUPS.map((key) => (
              <option key={key} value={key}>
                {JOB_GROUP_LABEL[key]}
              </option>
            ))}
          </Select>

          <Select
            value={urgency ?? ""}
            onChange={(e) => setParams({ priority: e.target.value || undefined })}
            aria-label="Filter by urgency"
          >
            <option value="">All urgencies</option>
            {URGENCIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </Select>

          <Select
            value={values.sortBy ?? "createdAt"}
            onChange={(e) => setParams({ sortBy: e.target.value })}
            aria-label="Sort jobs by"
          >
            <option value="createdAt">Requested date</option>
            <option value="updatedAt">Last updated</option>
            <option value="priority">Priority</option>
            <option value="offeredAmount">Offered amount</option>
          </Select>

          <Select
            value={values.sortOrder ?? "desc"}
            onChange={(e) => setParams({ sortOrder: e.target.value })}
            aria-label="Job sort direction"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </Select>
        </div>
      </div>

      <Card
        className={cn(
          "overflow-hidden",
          isFetching && !isLoading && "opacity-70 transition-opacity"
        )}
      >
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : !isLoading && data?.items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No jobs found"
            description={
              hasFilters
                ? "Try a different search or clear the filters."
                : "No jobs have been requested yet."
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th className="w-12">#</Th>
                  <Th>Job</Th>
                  <Th>Service</Th>
                  <Th>Customer</Th>
                  <Th>Technician</Th>
                  <Th>Status</Th>
                  <Th>Urgency</Th>
                  <Th>Requested</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading || !data ? (
                  <TableSkeleton columns={8} />
                ) : (
                  data.items.map((job, index) => {
                    const rowNumber = (activePage - 1) * activePageSize + index + 1;

                    return (
                      <Tr
                        key={job.id}
                        onClick={() => router.push(`/admin/jobs/${job.id}`)}
                        onMouseEnter={() => prefetchJob(job.id)}
                        onFocus={() => prefetchJob(job.id)}
                        label={`Open job ${job.reference}`}
                      >
                        <Td className="whitespace-nowrap text-xs font-medium text-slate-400">
                          {rowNumber}
                        </Td>
                        <Td>
                          <p className="max-w-[24rem] truncate font-medium text-slate-900">
                            {job.problem || job.service}
                          </p>
                          <p className="text-xs text-slate-500 flex items-center gap-2">
                            <span className="font-semibold text-slate-700">{job.reference}</span>
                            <span>·</span>
                            <span>{job.customer.name}</span>
                          </p>
                        </Td>
                        <Td className="whitespace-nowrap text-slate-600">
                          {job.service}
                        </Td>
                        <Td className="whitespace-nowrap text-slate-600">
                          {job.customer.name}
                        </Td>
                        <Td className="whitespace-nowrap">
                          {job.technician ? (
                            <span className="text-slate-600">
                              {job.technician.name}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              Not assigned
                            </span>
                          )}
                        </Td>
                        <Td>
                          <JobStatusBadge status={job.status} />
                        </Td>
                        <Td>
                          <UrgencyBadge urgency={job.urgency} />
                        </Td>
                        <Td className="whitespace-nowrap text-slate-600">
                          <span className="inline-flex items-center gap-2">
                            {formatRelative(job.createdAt)}
                            <ChevronRight
                              className="h-4 w-4 text-slate-400"
                              aria-hidden
                            />
                          </span>
                        </Td>
                      </Tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </>
        )}
        {data && !isError && (
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            disabled={isFetching}
            onPageChange={(p) => setParams({ page: p })}
          />
        )}
      </Card>

      <JobFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}