import { Leaf } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const swatches = [
  { label: "Primary", color: "bg-primary" },
  { label: "Secondary", color: "bg-secondary" },
  { label: "Surface", color: "bg-card" },
  { label: "Muted", color: "bg-muted" },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-8 px-5 py-12 sm:px-8 lg:px-12">
      <div className="flex items-center gap-3">
        <span
          className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <Leaf className="size-5" />
        </span>
        <span className="text-sm font-semibold tracking-wide text-muted-foreground">
          SMART WASTE
        </span>
      </div>
      <PageHeader
        title="Smart Waste Platform"
        description="A shared interface foundation for collection and recycling workflows."
      />
      <Card className="gap-5 border shadow-card">
        <CardHeader>
          <h2 className="text-section-title font-semibold">Design tokens</h2>
          <p className="text-sm text-muted-foreground">
            A preview of the interface palette and feedback states.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {swatches.map(({ label, color }) => (
              <div key={label} className="space-y-2">
                <div
                  aria-hidden="true"
                  className={`h-12 rounded-lg border ${color}`}
                />
                <p className="text-xs font-medium text-muted-foreground">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Feedback states">
            <StatusBadge tone="success">Success</StatusBadge>
            <StatusBadge tone="warning">Warning</StatusBadge>
            <StatusBadge tone="destructive">Destructive</StatusBadge>
            <StatusBadge tone="info">Information</StatusBadge>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
