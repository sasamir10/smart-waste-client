"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getActiveNavigationItem,
  getWorkspaceLink,
  workspaces,
  type WorkspaceRole,
} from "@/lib/navigation/workspaces";
import { cn } from "@/lib/utils";

type RoleNavigationProps = {
  role: WorkspaceRole;
  onNavigate?: () => void;
};

export function RoleNavigation({ role, onNavigate }: RoleNavigationProps) {
  const pathname = usePathname();
  const active = getActiveNavigationItem(role, pathname);
  const workspace = workspaces[role];

  return (
    <nav aria-label={`${workspace.label} workspace`} className="space-y-1">
      {workspace.items.map(({ label, href, icon: Icon }) => {
        const isActive = active?.href === href;
        return (
          <Link
            key={href}
            href={getWorkspaceLink(href)}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
