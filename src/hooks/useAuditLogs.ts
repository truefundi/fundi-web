"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { auditLogsApi, type AuditLogsQuery } from "@/lib/api/endpoints/audit-logs";

export const auditLogKeys = {
  all: ["audit-logs"] as const,
  list: (query: AuditLogsQuery) => ["audit-logs", "list", query] as const,
};

export function useAuditLogs(query: AuditLogsQuery) {
  return useQuery({
    queryKey: auditLogKeys.list(query),
    queryFn: ({ signal }) => auditLogsApi.list(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
}
