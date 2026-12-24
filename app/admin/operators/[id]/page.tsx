import { OperatorDetail } from "@/components/admin/operators";

export default async function OperatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperatorDetail id={id} />;
}
