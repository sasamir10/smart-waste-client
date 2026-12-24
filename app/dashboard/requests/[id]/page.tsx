import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";

export default function RequestDetailPage() {
  return (
    <WorkflowUnavailable
      title="Request details"
      description="View collection details and status history."
    />
  );
}
