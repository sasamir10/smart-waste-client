import { notFound } from "next/navigation";
import { PickupDraft } from "@/components/requests/pickup-draft";
import { WorkflowUnavailable } from "@/components/requests/workflow-unavailable";

const titles: Record<string, string> = {
  requests: "My requests",
  payments: "Payment history",
  profile: "Profile",
};
export const dynamicParams = false;
export function generateStaticParams() {
  return ["request-pickup", ...Object.keys(titles)].map((section) => ({
    section,
  }));
}
export default async function DashboardSection({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "request-pickup") return <PickupDraft />;
  if (!titles[section]) notFound();
  return (
    <WorkflowUnavailable
      title={titles[section]}
      description="View your account records."
    />
  );
}
