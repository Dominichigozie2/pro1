import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { SITE_URL } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PRO1. — Premium Website Marketplace & Digital Development Studio",
    template: "%s — PRO1.",
  },
  description:
    "Discover exceptional, ready-made website designs or commission a completely custom website. PRO1. is a digital design studio and premium website marketplace.",
  keywords: ["website templates", "premium websites", "custom web development", "web design studio", "website marketplace"],
  openGraph: {
    type: "website",
    siteName: "PRO1.",
    title: "PRO1. — Your Next Website Starts Here.",
    description: "Premium ready-made websites and custom web development.",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#1E1E1E",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
