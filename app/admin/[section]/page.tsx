import { notFound, redirect } from "next/navigation";
import { MasterManager } from "@/components/admin/master-manager";
import { AdminRequests } from "@/components/admin/requests";
import { OperatorDirectory } from "@/components/admin/operators";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";
import { RecyclingManager } from "@/components/admin/recycling-manager";
import { AdminAnalytics } from "@/components/admin/analytics";
import { Suspense } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import {
  adminRequestFilterQuery,
  parseAdminRequestFilters,
} from "@/lib/admin-request-filters";

export const dynamicParams = false;
export function generateStaticParams() {
  return getWorkspaceSections("admin");
}

export default async function AdminSection({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { section } = await params;
  if (section === "requests") {
    const { filters, page } = parseAdminRequestFilters(await searchParams);
    return (
      <AdminRequests
        key={adminRequestFilterQuery(filters, page)}
        initialFilters={filters}
        initialPage={page}
      />
    );
  }
  if (section === "categories") return <MasterManager kind="categories" />;
  if (section === "pricing") return <MasterManager kind="categories" pricing />;
  if (section === "areas") return <MasterManager kind="areas" />;
  if (section === "recycling-centers")
    return <MasterManager kind="recycling-centers" />;
  if (section === "operators") return <OperatorDirectory />;
  if (section === "recycling") return <RecyclingManager />;
  if (section === "reports")
    return (
      <Suspense
        fallback={<LoadingState label="Loading reporting" variant="cards" />}
      >
        <AdminAnalytics />
      </Suspense>
    );
  if (section === "customers") redirect("/admin/dashboard");
  notFound();
}
