import {
  ArrowLeftRight,
  BadgePercent,
  Banknote,
  Bike,
  BookOpen,
  Building2,
  ChartNoAxesCombined,
  Flag,
  History,
  Landmark,
  LayoutDashboard,
  ListChecks,
  PackageSearch,
  PackageX,
  ShieldAlert,
  SlidersHorizontal,
  Store,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { T } from "@/lib/i18n/translations";

export interface NavItemConfig {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  group?: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    key: "home",
    href: "/",
    label: T.overview,
    icon: LayoutDashboard,
    group: T.marketplace,
  },
  { key: "sellers", href: "/sellers", label: T.sellers, icon: Store },
  { key: "sla", href: "/sla", label: T.sla, icon: SlidersHorizontal },
  {
    key: "approvals",
    href: "/approvals",
    label: T.approvals,
    icon: ListChecks,
  },
  {
    key: "moderate",
    href: "/moderate",
    label: T.moderate,
    icon: PackageSearch,
  },
  { key: "promos", href: "/promos", label: T.promos, icon: BadgePercent },
  {
    key: "shipping",
    href: "/shipping",
    label: T.shipping,
    icon: Truck,
    group: T.finance,
  },
  { key: "bank", href: "/bank", label: T.bankFeed, icon: Landmark },
  { key: "settle", href: "/settle", label: T.settle, icon: Wallet },
  { key: "cash", href: "/cash", label: T.cashOut, icon: Banknote },
  { key: "treasury", href: "/treasury", label: T.treasury, icon: BookOpen },
  { key: "fx", href: "/fx", label: T.fx, icon: ArrowLeftRight },
  {
    key: "reports",
    href: "/reports",
    label: T.reports,
    icon: ChartNoAxesCombined,
  },
  {
    key: "returns",
    href: "/returns",
    label: T.returns,
    icon: PackageX,
    group: T.operations,
  },
  { key: "fleet", href: "/fleet", label: T.delivery, icon: Bike },
  {
    key: "compliance",
    href: "/compliance",
    label: T.compliance,
    icon: ShieldAlert,
  },
  {
    key: "businessUsers",
    href: "/business-users",
    label: T.businessUsers,
    icon: Building2,
    group: T.usersSection,
  },
  {
    key: "gates",
    href: "/gates",
    label: T.gates,
    icon: Flag,
    group: T.settings,
  },
  { key: "team", href: "/team", label: T.team, icon: Users },
  { key: "audit", href: "/audit", label: T.audit, icon: History },
];

export const MOBILE_NAV_KEYS = ["home", "sellers", "approvals", "bank"] as const;

export function getRouteKeyFromPath(pathname: string): string {
  if (pathname === "/") return "home";
  const found = NAV_ITEMS.find((n) => n.href === pathname);
  if (found) return found.key;
  if (pathname === "/more") return "more";
  return "home";
}
