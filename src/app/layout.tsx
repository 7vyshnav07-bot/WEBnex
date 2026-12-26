import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import Script from "next/script";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "WEBnex | Thoughtful websites for small businesses", template: "%s | WEBnex" },
  description: "A small independent web studio creating thoughtful, responsive websites for local businesses and growing teams.",
  openGraph: { type: "website", siteName: "WEBnex", title: "WEBnex | Thoughtful websites for small businesses", description: "A clear, thoughtful online presence for your business.", url: siteUrl },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark"><body><script dangerouslySetInnerHTML={{ __html: "window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};" }} /><Script defer src="/_vercel/insights/script.js" /><a href="#main-content" className="skip-link">Skip to content</a><SiteHeader />{children}<SiteFooter /></body></html>;
}

