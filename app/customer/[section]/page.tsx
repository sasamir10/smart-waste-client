import { WorkspacePlaceholder } from "@/components/shared/workspace-placeholder";
import { PickupDraft } from "@/components/requests/pickup-draft";
import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkspaceSections("customer");
}

export default async function WorkspaceSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "request-pickup") return <PickupDraft />;
  if (section === "requests") return <WorkflowUnavailable title="My requests" description="View your collection requests." />;
  return <WorkspacePlaceholder role="customer" section={section} />;
}
