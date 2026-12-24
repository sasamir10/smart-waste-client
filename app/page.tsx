import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  Leaf,
  Settings2,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { workspaces, type WorkspaceRole } from "@/lib/navigation/workspaces";

const entries = [
  {
    role: "admin",
    icon: Settings2,
    description: "Platform management and reporting.",
  },
  {
    role: "operator",
    icon: ClipboardList,
    description: "Assigned collections and schedules.",
  },
  {
    role: "customer",
    icon: UserRound,
    description: "Pickup requests and collection history.",
  },
] satisfies {
  role: WorkspaceRole;
  icon: typeof Settings2;
  description: string;
}[];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-8 px-5 py-12 sm:px-8 lg:px-12">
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
        description="Explore the workspace layouts in this development preview. These links do not sign you in."
      />
      <Link href="/waste-categories" className="w-fit text-sm font-medium text-primary underline">
        Browse waste categories
      </Link>
      <section aria-labelledby="workspace-heading" className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="workspace-heading"
            className="text-section-title font-semibold"
          >
            Workspace previews
          </h2>
          <Badge variant="secondary">Development</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {entries.map(({ role, icon: Icon, description }) => (
            <Link
              key={role}
              href={workspaces[role].basePath}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Card className="h-full border shadow-card transition-colors hover:border-primary/50">
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold">
                      {workspaces[role].label} Workspace
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
