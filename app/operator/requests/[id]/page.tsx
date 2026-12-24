import { OperatorRequestDetail } from "@/components/operator/request-detail";

export default async function OperatorRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperatorRequestDetail id={id} />;
}
