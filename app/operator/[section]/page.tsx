import { WorkspacePlaceholder } from "@/components/shared/workspace-placeholder";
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
  return <WorkspacePlaceholder role="operator" section={section} />;
}
