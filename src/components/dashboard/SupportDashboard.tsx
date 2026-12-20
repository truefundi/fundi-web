"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { DASHBOARD_INITIAL_QUERY, useDashboardActivityStream } from "@/hooks/useDashboard";
import {
  Activity,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  Layers,
  Megaphone,
  MessageSquareText,
  Scale,
  ShieldCheck,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui";
import { AttentionQueue } from "@/components/dashboard/AttentionQueue";
import { VerificationQueue } from "@/components/dashboard/VerificationQueue";

type NavTile = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
};

const SUPPORT_TILES: NavTile[] = [
  { label: "Jobs", description: "Track active, paused, and SOS requests", href: "/admin/jobs", icon: BriefcaseBusiness },
  { label: "Chats", description: "Inspect live customer-technician threads", href: "/admin/chats", icon: MessageSquareText },
  { label: "Disputes", description: "Review and resolve open escalations", href: "/admin/disputes", icon: Scale },
  { label: "Technicians", description: "Verify profiles and availability", href: "/admin/technicians", icon: Wrench },
  { label: "Customers", description: "Look up accounts and support history", href: "/admin/customers", icon: Users },
  { label: "Categories", description: "Manage service taxonomy", href: "/admin/categories", icon: Layers },
  { label: "Landing Ads", description: "Check active promotional placements", href: "/admin/landing-ads", icon: Megaphone },
  { label: "Service Records", description: "Audit completed job documentation", href: "/admin/service-records", icon: FileText },
  { label: "Users", description: "Manage user status and access", href: "/admin/users", icon: ShieldCheck },
];

export function SupportDashboard() {
  const { hasPermission } = useAuth();

  const canViewPayments = hasPermission("payments.view");
  const canViewTechnicians =
    hasPermission("technicians.view") || hasPermission("technicians.approve");
  const canViewChats = hasPermission("jobs.view") || hasPermission("disputes.view");

  // Keep activity stream strictly gated so unauthorized roles never trigger 403s
  const streamConnected = useDashboardActivityStream(DASHBOARD_INITIAL_QUERY);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Support Workspace</h1>
          <p className="text-sm text-slate-500">
            Operations queues, queues requiring attention, and account lookups.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
          <Activity className="h-3.5 w-3.5 text-brand-600" />
          Restricted view{canViewPayments ? " ? Payments enabled" : " ? Financials hidden"}
        </span>
      </div>

      {/* Top KPI strip: intentionally excludes Booking volume & revenue */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Open escalations"
          value={"\u2014"}
          icon={Scale}
          href="/admin/disputes"
        />
        <StatCard
          label="Active jobs"
          value={"\u2014"}
          icon={ClipboardList}
          href="/admin/jobs"
        />
        <StatCard
          label="Technician verifications"
          value={"\u2014"}
          icon={Wrench}
          href="/admin/technicians"
        />
        <StatCard
          label="Live conversations"
          value={canViewChats ? (streamConnected ? "Live" : "Idle") : "\u2014"}
          icon={MessageSquareText}
          href="/admin/chats"
        />
      </div>

      {/* Actionable queues */}
      <div className="grid gap-6 xl:grid-cols-2">
        <AttentionQueue />
        {canViewTechnicians && <VerificationQueue />}
      </div>

      {/* Sidebar-aligned modules */}
      <Card>
        <CardHeader
          title="Operations & People"
          description="Jump directly into the modules available to your account."
        />
        <CardBody>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SUPPORT_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.href}
                  href={tile.href}
                  className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:bg-brand-50/30"
                >
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-700 group-hover:bg-brand-100 group-hover:text-brand-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{tile.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{tile.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </CardBody>
      </Card>

      {canViewChats && (
  <Card>
    <CardHeader title="Recent activity" description="Live stream connection status for your permissions." />
    <CardBody>
      <p className="text-sm text-slate-500">{streamConnected ? "Connected to live dashboard event stream." : "Waiting for live stream events."}</p>
    </CardBody>
  </Card>
)}
    </div>
  );
}
