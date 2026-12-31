import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "Customer Workspace | EcoLoop",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AppShell role="customer">{children}</AppShell>;
}
