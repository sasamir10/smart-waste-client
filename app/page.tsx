import { CategoryPreview } from "@/components/public/category-preview";
import { HeroArt } from "@/components/public/hero-art";
import { CollectionProcess } from "@/components/public/process";
import { PublicShell } from "@/components/public/public-shell";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ClipboardList, Leaf, Recycle } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
    return (
        <PublicShell>
            <div className="mx-auto max-w-7xl space-y-16 px-5 py-10 sm:px-8 lg:py-16">
                <section className="grid items-center gap-8 rounded-3xl border bg-card p-6 shadow-card sm:p-10 lg:grid-cols-2">
                    <div className="space-y-5">
                        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                            Waste collection and recycling
                        </p>
                        <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                            A clearer path from waste to recycling.
                        </h1>
                        <p className="max-w-lg leading-relaxed text-muted-foreground">
                            Request a pickup, follow its progress and learn how
                            collected materials are sorted through one platform.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button
                                size="lg"
                                render={
                                    <Link href="/dashboard/request-pickup" />
                                }
                            >
                                Request Waste Pickup
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                render={<Link href="/services" />}
                            >
                                Explore Services
                            </Button>
                        </div>
                    </div>
                    <HeroArt />
                </section>
                <CategoryPreview />
                <section className="space-y-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                            The platform
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                            Why choose Smart Waste?
                        </h2>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        {[
                            {
                                icon: ClipboardList,
                                title: "Plan a pickup",
                                text: "Choose active categories and provide estimated quantities and a preferred date.",
                            },
                            {
                                icon: CheckCircle2,
                                title: "Follow the request",
                                text: "See the recorded status and collection details in your workspace.",
                            },
                            {
                                icon: Recycle,
                                title: "Understand sorting",
                                text: "The collection process records actual weights and recycling information.",
                            },
                        ].map(({ icon: Icon, title, text }) => (
                            <article
                                key={title}
                                className="space-y-3 rounded-xl border bg-card p-5"
                            >
                                <Icon className="size-6 text-primary" />
                                <h3 className="font-semibold">{title}</h3>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {text}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>
                <CollectionProcess />
                <section className="grid gap-5 rounded-2xl bg-secondary p-6 sm:p-8 md:grid-cols-[auto_1fr]">
                    <Leaf className="size-9 text-primary" />
                    <div className="space-y-2">
                        <h2 className="text-2xl font-semibold">
                            Recycling awareness
                        </h2>
                        <p className="max-w-3xl leading-relaxed text-secondary-foreground">
                            Separating materials helps keep useful resources
                            available for recycling. Check the accepted examples
                            for each category before preparing a pickup.
                        </p>
                        <Link
                            href="/waste-categories"
                            className="font-medium text-primary underline"
                        >
                            Explore accepted materials
                        </Link>
                    </div>
                </section>
                <section className="grid gap-4 md:grid-cols-2">
                    <article className="space-y-2 rounded-xl border bg-card p-5">
                        <h2 className="text-xl font-semibold">
                            Before your pickup
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Check your service area, separate the materials and
                            estimate each category’s weight.
                        </p>
                        <Button
                            variant="outline"
                            render={<Link href="/dashboard/request-pickup" />}
                        >
                            Prepare a request
                        </Button>
                    </article>
                    <article className="space-y-2 rounded-xl border bg-card p-5">
                        <h2 className="text-xl font-semibold">
                            Meet the workflow
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Learn how Customers, Operators and Admin work
                            together across a collection.
                        </p>
                        <Button
                            variant="outline"
                            render={<Link href="/about" />}
                        >
                            About the platform
                        </Button>
                    </article>
                </section>
            </div>
        </PublicShell>
    );
}
