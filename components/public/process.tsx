import {
  ClipboardList,
  ClipboardCheck,
  Recycle,
  Scale,
  Tags,
} from "lucide-react";

const steps = [
  {
    icon: Tags,
    title: "Choose categories",
    text: "Select the materials you want collected.",
  },
  {
    icon: ClipboardList,
    title: "Submit a request",
    text: "Add quantities and preferred pickup details.",
  },
  {
    icon: ClipboardCheck,
    title: "Review and assignment",
    text: "An Admin reviews the request and assigns an Operator.",
  },
  {
    icon: Scale,
    title: "Collection",
    text: "The Operator records the actual collected weight.",
  },
  {
    icon: Recycle,
    title: "Payment and recycling",
    text: "The final fee is paid and sorting is recorded.",
  },
];

export function CollectionProcess() {
  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          The process
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          How it works
        </h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <div key={title} className="space-y-3 rounded-xl border bg-card p-4">
            <div className="flex items-center justify-between text-primary">
              <Icon className="size-5" />
              <span className="text-xs">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
