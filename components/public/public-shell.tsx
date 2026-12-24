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
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-semibold">
              <Leaf className="size-5 text-primary" /> Smart Waste
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              A platform for requesting waste collection and tracking the
              journey from pickup to recycling.
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Explore</h2>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <Link href="/about">About Us</Link>
              <Link href="/services">Services</Link>
              <Link href="/waste-categories">Waste Categories</Link>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Information</h2>
            <div className="grid gap-2 text-sm text-muted-foreground">
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms and Conditions</Link>
            </div>
          </div>
          <div className="space-y-3">
            <h2 className="font-semibold">Categories</h2>
            <FooterCategories />
          </div>
        </div>
        <div className="border-t px-5 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Smart Waste Platform
        </div>
      </footer>
    </div>
  );
}
