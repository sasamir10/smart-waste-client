import { PublicShell } from "@/components/public/public-shell";
import { CollectionProcess } from "@/components/public/process";

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="animate-ecoloop-enter mx-auto max-w-6xl space-y-12 px-5 py-12 sm:px-8">
        <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-card sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            About EcoLoop
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Making collection easier to follow
          </h1>
          <p className="max-w-3xl leading-relaxed text-muted-foreground">
            EcoLoop connects households and businesses with a collection
            team. Its purpose is to make pickup requests clear and encourage
            responsible sorting and recycling.
          </p>
        </section>
        <section className="grid gap-5 md:grid-cols-2">
          <article className="space-y-2">
            <h2 className="text-2xl font-semibold">Our approach</h2>
            <p className="leading-relaxed text-muted-foreground">
              Customers select accepted materials and estimate quantities. Admin
              reviews the request and assigns an Operator, who confirms the
              schedule and records the actual collection.
            </p>
          </article>
          <article className="space-y-2">
            <h2 className="text-2xl font-semibold">
              Environmental responsibility
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Recording recyclable and non-recyclable quantities helps describe
              what happens to collected waste. Each role contributes to a
              traceable collection process.
            </p>
          </article>
        </section>
        <CollectionProcess />
      </div>
    </PublicShell>
  );
}
