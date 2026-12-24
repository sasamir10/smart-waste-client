import { notFound } from "next/navigation";
import { AssignedRequests } from "@/components/operator/request-list";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";

export const dynamicParams = false;
export function generateStaticParams() {
  return getWorkspaceSections("operator");
}
export default async function OperatorSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "requests") return <AssignedRequests key="requests" />;
  if (section === "schedule")
    return (
      <AssignedRequests key="schedule" initialStatus="SCHEDULED" title="Scheduled pickups" />
    );
  if (section === "history")
    return (
      <AssignedRequests
        key="history"
        initialStatus="COMPLETED"
        title="Completed collections"
      />
    );
  notFound();
}
