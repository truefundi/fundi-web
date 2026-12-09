import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  Radio,
  Scale,
  Star,
  Wrench,
  Users,
  ShieldCheck,
  Tags,
  Megaphone,
  CreditCard,
  FileText,
  BarChart3,
  UserCog,
  History,
  type LucideIcon,
} from "lucide-react";
import type { PermissionKey } from "@/types/staff";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: PermissionKey; // Omit if accessible to all staff
};

export type NavSection = {
  title?: string;
  items: NavItem[];
};

export const navigation: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Jobs", href: "/admin/jobs", icon: Briefcase, permission: "jobs.view" },
      { label: "Chats", href: "/admin/job-chats", icon: MessageSquare, permission: "conversations.view" },
      { label: "Broadcasts", href: "/admin/broadcasts", icon: Radio, permission: "broadcasts.send" },
      { label: "Disputes", href: "/admin/disputes", icon: Scale, permission: "disputes.manage" },
      { label: "Ratings", href: "/admin/ratings", icon: Star, permission: "ratings.manage" },
    ],
  },
  {
    title: "People",
    items: [
      { label: "Technicians", href: "/admin/technicians", icon: Wrench, permission: "technicians.view" },
      { label: "Customers", href: "/admin/customers", icon: Users, permission: "users.view" },
      { label: "Staff", href: "/admin/staff", icon: ShieldCheck, permission: "staff.view" },
    ],
  },
  {
    title: "Business",
    items: [
      { label: "Categories", href: "/admin/categories", icon: Tags, permission: "catalog.view" },
      { label: "Landing Ads", href: "/admin/ads", icon: Megaphone, permission: "ads.view" },
      { label: "Payments", href: "/admin/payments", icon: CreditCard, permission: "payments.view" },
      { label: "Service Records", href: "/admin/records", icon: FileText, permission: "jobs.view" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Users", href: "/admin/users", icon: UserCog, permission: "users.view" },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: History, permission: "audit.view" },
      { label: "Reports", href: "/admin/reports", icon: BarChart3, permission: "payments.view" },
    ],
  },
];
