import { notFound, redirect } from "next/navigation";
import { MasterManager } from "@/components/admin/master-manager";
import { AdminRequests } from "@/components/admin/requests";
import { OperatorDirectory } from "@/components/admin/operators";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";
import { RecyclingManager } from "@/components/admin/recycling-manager";

export const dynamicParams = false;
export function generateStaticParams() {
  return getWorkspaceSections("admin");
}

export default async function AdminSection({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ operatorId?: string }>;
}) {
  const { section } = await params;
  if (section === "requests") {
    const { operatorId } = await searchParams;
    return (
      <AdminRequests
        initialOperator={
          operatorId && /^[a-f\d]{24}$/i.test(operatorId) ? operatorId : ""
        }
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
  if (section === "customers" || section === "reports")
    redirect("/admin/dashboard");
  notFound();
}
