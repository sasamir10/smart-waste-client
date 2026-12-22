import Link from "next/link";
import { ArrowLeftRight, Leaf } from "lucide-react";
import { RoleNavigation } from "@/components/layout/role-navigation";
import { workspaces, type WorkspaceRole } from "@/lib/navigation/workspaces";

type SidebarContentProps = {
  role: WorkspaceRole;
  onNavigate?: () => void;
};

export function SidebarContent({ role, onNavigate }: SidebarContentProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
      >
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <Leaf className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-semibold text-foreground">
            Smart Waste
          </span>
          <span className="block text-xs text-muted-foreground">
            Collection platform
          </span>
        </span>
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {workspaces[role].label} workspace
        </p>
        <RoleNavigation role={role} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-sidebar-border p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeftRight className="size-4" aria-hidden="true" />
          Switch workspace
        </Link>
      </div>
    </div>
  );
}
