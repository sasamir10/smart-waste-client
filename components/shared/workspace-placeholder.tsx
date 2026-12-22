import { FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import {
  getWorkspaceSection,
  workspaces,
  type WorkspaceRole,
} from "@/lib/navigation/workspaces";

export function WorkspacePlaceholder({
  role,
  section,
}: {
  role: WorkspaceRole;
  section?: string;
}) {
  const item = getWorkspaceSection(role, section);
  if (!item) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={item.label}
        description={`${workspaces[role].label} workspace preview.`}
      />
      <EmptyState
        title="Feature not implemented"
        description="This page establishes the workspace navigation. Functionality will be added in a later step."
        icon={<FileText className="size-5" />}
      />
    </div>
  );
}
