"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SearchInput,
  Spinner,
  Table,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { env } from "@/config/env";
import { api, unwrap } from "@/lib/api/client";

interface AuditLogItem {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  actorId?: string | null;
  metadata?: unknown;
  createdAt: string;
}

interface AuditLogsResponse {
  items: AuditLogItem[];
  total: number;
  limit: number;
  offset: number;
}

function getAuditEndpoint(): string {
  return env.apiUrl.replace(/\/$/, "").endsWith("/api/v1")
    ? "/admin/audit-logs"
    : "/api/v1/admin/audit-logs";
}

function formatDetails(item: AuditLogItem): string {
  const parts: string[] = [];
  if (item.fromStatus || item.toStatus) {
    parts.push(`${item.fromStatus ?? "—"} -> ${item.toStatus ?? "—"}`);
  }
  if (item.metadata && typeof item.metadata === "object") {
    const summary = JSON.stringify(item.metadata);
    if (summary !== "{}") parts.push(summary);
  }
  return parts.length > 0 ? parts.join(" · ") : "Recorded action";
}

export function AuditLogsView() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["audit-logs", { limit: 100, offset: 0 }],
    queryFn: ({ signal }) =>
      unwrap(
        api.get<AuditLogsResponse>(getAuditEndpoint(), {
          query: { limit: 100, offset: 0 },
          signal,
        }),
      ),
    enabled: Boolean(user),
  });

  const logs = data?.items ?? [];

  const filtered = logs.filter((log) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const actorLabel = log.actorId ?? "System";
    const targetLabel = `${log.entityType} ${log.entityId}`;
    return (
      actorLabel.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      targetLabel.toLowerCase().includes(q) ||
      formatDetails(log).toLowerCase().includes(q)
    );
  });

  return (
    <>
      <PageHeader
        title="System Activity & Audit Logs"
        description="Monitor all actions performed by staff members with exact timestamps."
      />

      <div className="mb-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search audit logs..."
          className="lg:w-96"
        />
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner size="md" />
          </div>
        ) : isError ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-red-700">
              {error instanceof Error
                ? error.message
                : "Failed to load audit logs."}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-semibold text-slate-800 underline"
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={History}
            title="No activity recorded yet"
            description="Actions performed by staff members will appear here."
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Actor</Th>
                <Th>Entity</Th>
                <Th>Action</Th>
                <Th>Target ID</Th>
                <Th>Details</Th>
                <Th>Date & Time</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => {
                const actorLabel = log.actorId ?? "System";
                return (
                  <Tr key={log.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={actorLabel} />
                        <span className="font-medium text-slate-900">
                          {actorLabel}
                        </span>
                      </div>
                    </Td>
                    <Td>
                      <Badge tone="neutral">{log.entityType}</Badge>
                    </Td>
                    <Td className="font-medium text-slate-800">{log.action}</Td>
                    <Td className="text-slate-600">{log.entityId}</Td>
                    <Td className="max-w-xs truncate text-slate-500">
                      {formatDetails(log)}
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600">
                      {new Date(log.createdAt).toLocaleString("en-RW", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}