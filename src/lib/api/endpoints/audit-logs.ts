import { api, unwrap } from "../client";

export type AuditLogActor = {
  id: string;
  fullName: string;
  role: string;
};

export type AuditLog = {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  actorId: string | null;
  actor: AuditLogActor | null;
  metadata: unknown;
  createdAt: string;
};

export type AuditLogsPage = {
  items: AuditLog[];
  total: number;
  limit: number;
  offset: number;
};

export type AuditLogsQuery = {
  search?: string;
  limit: number;
  offset: number;
};

export const auditLogsApi = {
  list(query: AuditLogsQuery, signal?: AbortSignal): Promise<AuditLogsPage> {
    return unwrap(
      api.get<AuditLogsPage>("/admin/audit-logs", {
        query,
        signal,
      }),
    );
  },
};
