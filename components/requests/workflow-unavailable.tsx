import { ClipboardList } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export function WorkflowUnavailable({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <EmptyState
        title="Authentication required"
        icon={<ClipboardList className="size-5" />}
        description="This workspace will show live records when the protected services are available."
      />
    </div>
  );
}
