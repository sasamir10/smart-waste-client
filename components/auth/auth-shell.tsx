import Link from "next/link";
import type { ReactNode } from "react";
import { Leaf, Recycle } from "lucide-react";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0f4c38] via-[#146348] to-[#0a3828] px-6 py-6 text-white sm:px-10 sm:py-8 lg:px-14 lg:py-12 dark:from-[#0c261c] dark:via-[#113527] dark:to-[#081a13]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 top-1/2 hidden size-[34rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-1/2 hidden size-[23rem] -translate-y-1/2 rounded-full border border-white/10 lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 right-12 hidden size-16 rotate-6 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm lg:flex"
        >
          <Recycle className="size-7 text-[#a5e4b9]" />
        </div>

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-3 font-semibold tracking-tight text-white transition-opacity hover:opacity-90"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <Leaf className="size-5 text-[#a5e4b9]" />
            </span>
            <span className="text-lg">EcoLoop</span>
          </Link>
        </div>

        <div className="relative z-10 my-6 max-w-md space-y-4 lg:my-0">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#a5e4b9] uppercase">
            EcoLoop Collection &amp; Recycling
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.65rem] lg:leading-[1.12]">
            Cleaner cities start with smarter pickups.
          </h1>
          <p className="text-sm leading-relaxed text-white/80 sm:text-base">
            Schedule doorstep waste collection, track verified recycling
            outcomes, and keep neighborhoods sustainable.
          </p>
        </div>

        <div className="relative z-10 hidden items-center gap-3 text-xs text-white/70 lg:flex">
          <span className="inline-block size-2 rounded-full bg-[#8ed6af]" />
          <span>Role-verified access for Customers, Operators, and Admins</span>
        </div>
      </aside>

      <main className="flex flex-col justify-center bg-background px-6 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  );
}
