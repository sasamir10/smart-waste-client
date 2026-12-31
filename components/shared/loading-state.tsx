import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type LoadingStateVariant = "card" | "cards" | "table" | "detail" | "form";

type LoadingStateProps = {
  label?: string;
  variant?: LoadingStateVariant;
  className?: string;
};

export function LoadingState({
  label = "Loading content",
  variant = "card",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("rounded-xl border bg-card p-5", className)}
    >
      <span className="sr-only">{label}</span>
      {variant === "cards" ? (
        <div
          aria-hidden="true"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2].map((index) => (
            <div key={index} className="space-y-3 rounded-lg border p-4">
              <Skeleton className="h-5 w-1/2 motion-reduce:animate-none" />
              <Skeleton className="h-4 w-full motion-reduce:animate-none" />
              <Skeleton className="h-4 w-2/3 motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      ) : variant === "table" ? (
        <div aria-hidden="true" className="space-y-3">
          <Skeleton className="h-8 w-full motion-reduce:animate-none" />
          {[0, 1, 2, 3].map((row) => (
            <Skeleton
              key={row}
              className="h-10 w-full motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : variant === "detail" ? (
        <div aria-hidden="true" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-7 w-48 motion-reduce:animate-none" />
            <Skeleton className="h-6 w-24 rounded-full motion-reduce:animate-none" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-20 w-full motion-reduce:animate-none" />
            <Skeleton className="h-20 w-full motion-reduce:animate-none" />
          </div>
          <Skeleton className="h-24 w-full motion-reduce:animate-none" />
        </div>
      ) : variant === "form" ? (
        <div aria-hidden="true" className="space-y-4">
          <Skeleton className="h-5 w-1/3 motion-reduce:animate-none" />
          <Skeleton className="h-10 w-full motion-reduce:animate-none" />
          <Skeleton className="h-10 w-full motion-reduce:animate-none" />
          <Skeleton className="h-10 w-36 motion-reduce:animate-none" />
        </div>
      ) : (
        <div aria-hidden="true" className="space-y-3">
          <Skeleton className="h-5 w-2/5 motion-reduce:animate-none" />
          <Skeleton className="h-4 w-full motion-reduce:animate-none" />
          <Skeleton className="h-4 w-3/4 motion-reduce:animate-none" />
        </div>
      )}
    </div>
  );
}
