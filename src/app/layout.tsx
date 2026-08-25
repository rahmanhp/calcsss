import type { Metadata, Viewport } from "next";
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Script from "next/script";
import "./globals.css";

const SITE_URL = "https://calcsss.vercel.app";
const SITE_NAME = "Calcsss";
const TITLE = "Simply. Calculate. — Calcsss";
const DESCRIPTION = "Calcsss is a simple, fast web calculator with Standard and Scientific modes.";

const THEME_STORAGE_KEY = "calcsss-theme";

const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("${THEME_STORAGE_KEY}");
    var mode = stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    var resolved = mode === "system"
      ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : mode;
    document.documentElement.classList.add(resolved);
    document.documentElement.setAttribute("data-theme-mode", mode);
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | " + SITE_NAME,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "calculator",
    "online calculator",
    "scientific calculator",
    "web calculator",
    "Calcsss"
  ],
  alternates: {
    canonical: SITE_URL,
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg" },
      { url: "/logo/logo-favicon-neutral.svg", media: "(prefers-color-scheme: light)" },
      { url: "/logo/logo-favicon-neutral-inverse.svg", media: "(prefers-color-scheme: dark)" },
    ],
    apple: [
      { url: "/logo/logo-icon-neutral-192px.png", media: "(prefers-color-scheme: light)" },
      { url: "/logo/logo-icon-neutral-inverse-192px.png", media: "(prefers-color-scheme: dark)" },
    ],
  },
  verification: {
    google: "K4QA6NDRDIiSri7kiKksMrQKzE1_cDSbLrztdWvjF3I",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0E" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <main>{children}</main>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
