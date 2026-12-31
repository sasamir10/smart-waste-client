import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
    title: {
        default: "EcoLoop",
        template: "%s | EcoLoop",
    },
    description: "EcoLoop — Smart Waste Collection & Recycling Platform",
};

export default function RootLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
