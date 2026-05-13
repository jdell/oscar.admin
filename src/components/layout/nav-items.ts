import {
  Building2,
  Inbox,
  KeyRound,
  Flag,
  ShieldCheck,
  FileText,
  Database,
  Webhook,
  Lock,
  Video,
  HardDrive,
  Gauge,
  Hash,
  UserX,
  Network,
  HeartPulse,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matches?: (pathname: string) => boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const starts = (prefix: string) => (p: string) => p.startsWith(prefix);

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Platform",
    items: [
      { label: "Organizations", href: "/organizations", icon: Building2, matches: starts("/organizations") },
      { label: "Leads", href: "/leads", icon: Inbox, matches: starts("/leads") },
      { label: "Licenses", href: "/licenses", icon: KeyRound, matches: starts("/licenses") },
      { label: "Features", href: "/features", icon: Flag, matches: starts("/features") },
    ],
  },
  {
    label: "Compliance",
    items: [
      { label: "HIPAA Dashboard", href: "/compliance", icon: ShieldCheck, matches: (p) => p === "/compliance" },
      { label: "Audit Logs", href: "/compliance/audit", icon: FileText, matches: starts("/compliance/audit") },
      { label: "Retention Policies", href: "/compliance/retention", icon: Database, matches: starts("/compliance/retention") },
    ],
  },
  {
    label: "Integration",
    items: [
      { label: "Telehealth", href: "/telehealth", icon: Video, matches: starts("/telehealth") },
      { label: "Webhooks", href: "/webhooks", icon: Webhook, matches: starts("/webhooks") },
      { label: "API Keys", href: "/api-keys", icon: Lock, matches: starts("/api-keys") },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Cache", href: "/cache", icon: HardDrive, matches: starts("/cache") },
      { label: "Rate Limits", href: "/rate-limits", icon: Gauge, matches: starts("/rate-limits") },
      { label: "Counters", href: "/counters", icon: Hash, matches: starts("/counters") },
      { label: "User Expirations", href: "/user-expirations", icon: UserX, matches: starts("/user-expirations") },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Org Hierarchy", href: "/org-hierarchy", icon: Network, matches: starts("/org-hierarchy") },
      { label: "FHIR Viewer", href: "/fhir-viewer", icon: HeartPulse, matches: starts("/fhir-viewer") },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
