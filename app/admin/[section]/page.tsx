import { WorkspacePlaceholder } from "@/components/shared/workspace-placeholder";
import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkspaceSections("admin");
}

export default async function WorkspaceSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "requests") return <WorkflowUnavailable title="Collection requests" description="Review and manage collection requests." />;
  return <WorkspacePlaceholder role="admin" section={section} />;
}
