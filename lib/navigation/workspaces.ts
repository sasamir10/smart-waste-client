import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  History,
  LayoutDashboard,
  MapPin,
  PlusCircle,
  Recycle,
  Tags,
  Bot,
  User,
  UserCog,
  type LucideIcon,
} from "lucide-react";

export type WorkspaceRole = "admin" | "operator" | "customer";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type WorkspaceConfig = {
  label: string;
  basePath: string;
  items: readonly NavigationItem[];
};

export const workspaces: Record<WorkspaceRole, WorkspaceConfig> = {
  admin: {
    label: "Admin",
    basePath: "/admin",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      {
        label: "Collection Requests",
        href: "/admin/requests",
        icon: ClipboardList,
      },
      { label: "Operators", href: "/admin/operators", icon: UserCog },
      { label: "Waste Categories", href: "/admin/categories", icon: Tags },
      { label: "Pricing", href: "/admin/pricing", icon: CircleDollarSign },
      { label: "Collection Areas", href: "/admin/areas", icon: MapPin },
      {
        label: "Recycling Centers",
        href: "/admin/recycling-centers",
        icon: Recycle,
      },
      { label: "Recycling", href: "/admin/recycling", icon: Recycle },
    ],
  },
  operator: {
    label: "Operator",
    basePath: "/operator",
    items: [
      { label: "Overview", href: "/operator", icon: LayoutDashboard },
      {
        label: "Assigned Requests",
        href: "/operator/requests",
        icon: ClipboardList,
      },
      { label: "Schedule", href: "/operator/schedule", icon: CalendarDays },
      { label: "Recycling", href: "/operator/recycling", icon: Recycle },
      { label: "Collection History", href: "/operator/history", icon: History },
    ],
  },
  customer: {
    label: "Customer",
    basePath: "/customer",
    items: [
      { label: "Overview", href: "/customer", icon: LayoutDashboard },
      {
        label: "New Collection Request",
        href: "/customer/request-pickup",
        icon: PlusCircle,
      },
      { label: "My Requests", href: "/customer/requests", icon: ClipboardList },
      {
        label: "Payment History",
        href: "/customer/payments",
        icon: CreditCard,
      },
      { label: "Waste Assistant", href: "/dashboard/assistant", icon: Bot },
      { label: "Profile", href: "/dashboard/profile", icon: User },
    ],
  },
};

export function getActiveNavigationItem(role: WorkspaceRole, pathname: string) {
  const { basePath, items } = workspaces[role];
  const path = pathname.replace(/\/+$/, "") || "/";
  return items.find(
    (item) =>
      path === getWorkspaceLink(item.href) ||
      path === item.href ||
      (getWorkspaceLink(item.href) !== item.href &&
        item.href !== basePath &&
        path.startsWith(getWorkspaceLink(item.href) + "/")) ||
      (item.href !== basePath && path.startsWith(item.href + "/")),
  );
}

export function getWorkspaceLink(href: string) {
  const aliases: Record<string, string> = {
    "/admin": "/admin/dashboard",
    "/operator": "/operator/dashboard",
    "/customer": "/dashboard",
    "/customer/request-pickup": "/dashboard/request-pickup",
    "/customer/requests": "/dashboard/requests",
    "/customer/payments": "/dashboard/payments",
    "/customer/assistant": "/dashboard/assistant",
  };
  return aliases[href] ?? href;
}

export function getWorkspaceSections(role: WorkspaceRole) {
  const { basePath, items } = workspaces[role];
  return items
    .filter((item) => item.href.startsWith(`${basePath}/`))
    .map((item) => ({ section: item.href.slice(basePath.length + 1) }));
}

export function getWorkspaceSection(role: WorkspaceRole, section?: string) {
  const { basePath, items } = workspaces[role];
  const href = section ? `${basePath}/${section}` : basePath;
  return items.find((item) => item.href === href);
}
