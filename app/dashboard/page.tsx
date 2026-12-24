import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";

export default function DashboardPage() {
  return (
    <WorkflowUnavailable
      title="Customer dashboard"
      description="Your collection activity and account overview."
    />
  );
}
