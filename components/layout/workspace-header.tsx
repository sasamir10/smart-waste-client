"use client";

import { Bell, ChevronRight, LogOut, UserRound } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  getActiveNavigationItem,
  workspaces,
  type WorkspaceRole,
} from "@/lib/navigation/workspaces";

export function WorkspaceHeader({ role }: { role: WorkspaceRole }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const workspace = workspaces[role];
  const [signOutError, setSignOutError] = useState(false);
  const title =
    getActiveNavigationItem(role, pathname)?.label ?? workspace.label;

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <MobileNavigation role={role} />
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">
            {workspace.label}
          </span>
          <ChevronRight
            className="hidden size-4 shrink-0 text-muted-foreground sm:block"
            aria-hidden="true"
          />
          <span className="truncate font-semibold text-foreground">
            {title}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {signOutError && (
          <span className="sr-only" role="alert">
            Sign out failed. Retry.
          </span>
        )}
        <Badge variant="secondary">{workspace.label}</Badge>
        <span
          role="img"
          aria-label="Notifications unavailable in preview"
          title="Notifications unavailable in preview"
          className="hidden size-8 items-center justify-center rounded-lg text-muted-foreground sm:flex"
        >
          <Bell className="size-4" aria-hidden="true" />
        </span>
        <div className="flex items-center gap-2 border-l pl-3">
          <span
            className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground"
            aria-hidden="true"
          >
            <UserRound className="size-4" />
          </span>
          <span className="hidden text-sm font-medium text-muted-foreground xl:inline">
            {session?.user.name ?? "Signed in"}
          </span>
        </div>
        <Button
          aria-label="Sign out"
          onClick={async () => {
            const result = await authClient.signOut();
            if (result.error) {
              setSignOutError(true);
              return;
            }
            router.replace("/login");
          }}
          size="icon"
          variant="ghost"
        >
          <LogOut aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
