import Link from "next/link";
import { Leaf } from "lucide-react";
import type { ReactNode } from "react";
import { PublicNavigation } from "./public-navigation";
import { FooterCategories } from "./footer-categories";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicNavigation />
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-card">
        <nav
          aria-label="Footer navigation"
          className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4"
        >
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span
                className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
                aria-hidden="true"
              >
                <Leaf className="size-4" />
              </span>
              <span>EcoLoop</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A platform for requesting waste collection and tracking the
              journey from pickup to recycling.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Explore</h2>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/about"
              >
                About Us
              </Link>
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/services"
              >
                Services
              </Link>
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/waste-categories"
              >
                Waste Categories
              </Link>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Legal &amp; Support</h2>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/privacy"
              >
                Privacy Policy
              </Link>
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/terms"
              >
                Terms and Conditions
              </Link>
              <Link
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href="/dashboard/request-pickup"
              >
                Request Pickup
              </Link>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Categories</h2>
            <FooterCategories />
          </div>
        </nav>
        <div className="border-t px-5 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} EcoLoop · Smart Waste Collection &amp;
          Recycling Platform
        </div>
      </footer>
    </div>
  );
}
