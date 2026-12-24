import { WorkspacePlaceholder } from "@/components/shared/workspace-placeholder";
import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";
import { getWorkspaceSections } from "@/lib/navigation/workspaces";

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkspaceSections("operator");
}

export default async function WorkspaceSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "requests") return <WorkflowUnavailable title="Assigned requests" description="View assigned collection work." />;
  return <WorkspacePlaceholder role="operator" section={section} />;
}
