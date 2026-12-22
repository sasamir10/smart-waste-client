"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SidebarContent } from "@/components/layout/sidebar-content";
import { workspaces, type WorkspaceRole } from "@/lib/navigation/workspaces";

export function MobileNavigation({ role }: { role: WorkspaceRole }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon-lg" className="lg:hidden" />
        }
      >
        <Menu aria-hidden="true" />
        <span className="sr-only">Open workspace navigation</span>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-72 max-w-[calc(100vw-2rem)] gap-0 p-0 sm:max-w-72"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{workspaces[role].label} navigation</SheetTitle>
          <SheetDescription>Navigate the workspace preview.</SheetDescription>
        </SheetHeader>
        <SidebarContent role={role} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
