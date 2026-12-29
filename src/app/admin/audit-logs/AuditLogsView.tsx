"use client";

import { useDebouncedSearch, useUrlFilters } from "@/hooks/useUrlFilters";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import { USER_ROLE_LABELS, type UserRole } from "@/types/user";
import { History, RefreshCw } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from "@/components/ui";

const FILTER_KEYS = ["search"] as const;
const PAGE_SIZE = 10;
const PRIVATE_METADATA_KEY = /password|token|secret|phone|email|address|national.?id|pin/i;

function humanize(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split("_")
    .flatMap((word) => word.split(" "))
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function detailsFor(log: {
  fromStatus: string | null;
  toStatus: string | null;
  metadata: unknown;
}) {
  const details: string[] = [];
  if (log.fromStatus || log.toStatus) {
    details.push(
      `${log.fromStatus ?? "—"} → ${log.toStatus ?? "—"}`,
    );
  }

  if (log.metadata && typeof log.metadata === "object" && !Array.isArray(log.metadata)) {
    const metadataDetails = Object.entries(log.metadata)
      .filter(([key, value]) => {
        if (PRIVATE_METADATA_KEY.test(key)) return false;
        return (
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean" ||
          (key === "changedFields" &&
            Array.isArray(value) &&
            value.every((field) => typeof field === "string"))
        );
      })
      .slice(0, 3)
      .map(([key, value]) => {
        const text = Array.isArray(value)
          ? value.join(", ")
          : String(value);
        return `${humanize(key)}: ${text.slice(0, 80)}`;
      });
    details.push(...metadataDetails);
  }

  return details.join(" · ") || "—";
}

export function AuditLogsView() {
  const { values, page, setParams } = useUrlFilters(FILTER_KEYS);
  const [search, setSearch] = useDebouncedSearch(
    values.search ?? "",
    (value) => setParams({ search: value }),
  );
  const query = {
    search: values.search,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
  const { data, isLoading, isError, error, isFetching, refetch } =
    useAuditLogs(query);

  return (
    <>
      <PageHeader
        title="System Activity & Audit Logs"
        description="Review recorded changes across the platform, including who performed them and when."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search action, record, actor, or role..."
          className="lg:w-96"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <Card className="overflow-hidden">
        {isError ? (
          <ErrorState
            title="Could not load audit activity"
            message={error instanceof Error ? error.message : "The audit log request failed."}
            onRetry={() => void refetch()}
          />
        ) : isLoading ? (
          <Table>
            <thead>
              <tr>
                <Th>Actor</Th>
                <Th>Role</Th>
                <Th>Action</Th>
                <Th>Target / Record</Th>
                <Th>Details</Th>
                <Th>Date & Time</Th>
              </tr>
            </thead>
            <tbody>
              <TableSkeleton columns={6} />
            </tbody>
          </Table>
        ) : data?.items.length ? (
          <>
            <Table stickyFirstColumn>
              <thead>
                <tr>
                  <Th>Actor</Th>
                  <Th>Role</Th>
                  <Th>Action</Th>
                  <Th>Target / Record</Th>
                  <Th>Details</Th>
                  <Th>Date & Time</Th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((log) => {
                  const actorName =
                    log.actor?.fullName ??
                    (log.actorId ? "Former user" : "System");
                  const role = log.actor?.role;

                  return (
                    <Tr key={log.id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <Avatar name={actorName} />
                          <span className="font-medium text-slate-900">
                            {actorName}
                          </span>
                        </div>
                      </Td>
                      <Td>
                        {role ? (
                          <Badge tone="neutral">
                            {USER_ROLE_LABELS[role as UserRole] ?? role}
                          </Badge>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </Td>
                      <Td className="font-medium text-slate-800">
                        {humanize(log.action)}
                      </Td>
                      <Td className="text-slate-600">
                        <span className="font-medium">{log.entityType}</span>
                        <span className="ml-1 text-xs text-slate-500">
                          {log.entityId.slice(0, 8)}
                        </span>
                      </Td>
                      <Td className="max-w-sm text-slate-500">
                        <span className="line-clamp-2">
                          {detailsFor(log)}
                        </span>
                      </Td>
                      <Td className="whitespace-nowrap text-slate-600">
                        {new Date(log.createdAt).toLocaleString("en-RW", {
                          timeZone: "Africa/Kigali",
                          dateStyle: "medium",
                          timeStyle: "medium",
                        })}
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={data.total}
              onPageChange={(nextPage) =>
                setParams({ page: nextPage, search: values.search })
              }
              disabled={isFetching}
            />
          </>
        ) : (
          <>
            <EmptyState
              icon={History}
              title={values.search ? "No matching activity" : "No activity recorded yet"}
              description={
                values.search
                  ? "Try a different search term."
                  : "Recorded system changes will appear here."
              }
            />
            {data && page > 1 && (
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={data.total}
                onPageChange={(nextPage) =>
                  setParams({ page: nextPage, search: values.search })
                }
                disabled={isFetching}
              />
            )}
          </>
        )}
      </Card>
    </>
  );
}
