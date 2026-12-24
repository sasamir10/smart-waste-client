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
        title="Service integration pending"
        icon={<ClipboardList className="size-5" />}
        description="This view will show live records when its business workflow is connected."
      />
    </div>
  );
}
