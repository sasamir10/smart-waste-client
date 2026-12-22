import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "Operator Workspace | Smart Waste Platform",
};

export default function WorkspaceLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <AppShell role="operator">{children}</AppShell>;
}
