import type { ReactNode } from "react";
import { SidebarContent } from "@/components/layout/sidebar-content";
import { WorkspaceHeader } from "@/components/layout/workspace-header";
import { WorkspaceGuard } from "@/components/auth/workspace-guard";
import type { WorkspaceRole } from "@/lib/navigation/workspaces";

type AppShellProps = {
  role: WorkspaceRole;
  children: ReactNode;
};

export function AppShell({ role, children }: AppShellProps) {
  return (
    <WorkspaceGuard role={role}>
      <div className="min-h-dvh bg-background lg:flex">
        <a
          href="#workspace-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:p-3 focus:text-foreground"
        >
          Skip to workspace content
        </a>
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
          <SidebarContent role={role} />
        </aside>
        <div className="min-w-0 flex-1">
          <WorkspaceHeader role={role} />
          <main
            id="workspace-content"
            className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10"
          >
            {children}
          </main>
        </div>
      </div>
    </WorkspaceGuard>
  );
}
