import { notFound } from "next/navigation";
import { PickupDraft } from "@/components/requests/pickup-draft";
import { RequestHistory } from "@/components/customer/request-list";
import { CustomerProfile } from "@/components/customer/profile";
import { PaymentHistory } from "@/components/customer/payment-history";
import { WasteAssistant } from "@/components/customer/waste-assistant";

const titles: Record<string, string> = {
  requests: "My requests",
  payments: "Payment history",
  profile: "Profile",
  assistant: "Waste Assistant",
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
  if (section === "requests") return <RequestHistory />;
  if (section === "payments") return <PaymentHistory />;
  if (section === "profile") return <CustomerProfile />;
  if (section === "assistant") return <WasteAssistant />;
  notFound();
}
