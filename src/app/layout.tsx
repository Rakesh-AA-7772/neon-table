import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ATOMIC TABLE — Understand the building blocks",
  description: "An interactive, progressive periodic table. Explore all 118 elements, atomic structure, periodic trends, and scientific properties.",
  applicationName: "ATOMIC TABLE"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
