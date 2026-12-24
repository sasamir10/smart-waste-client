import Link from "next/link";
import { Leaf } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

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
        description="Explore waste categories and sign in to access your role-specific workspace."
      />
      <div className="flex flex-wrap gap-3">
        <Button render={<Link href="/waste-categories" />}>
          Browse waste categories
        </Button>
        <Button render={<Link href="/login" />} variant="outline">
          Sign in
        </Button>
        <Button render={<Link href="/register" />} variant="outline">
          Register
        </Button>
      </div>
    </main>
  );
}
