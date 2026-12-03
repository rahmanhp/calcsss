import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { MODE_CONTENT } from "@/app/_content/modeContent";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/app/_utils/site";
import "./globals.css";

const DEFAULT_CONTENT = MODE_CONTENT.standard;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_CONTENT.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_CONTENT.description,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME }],
  creator: AUTHOR_NAME,
  category: "utilities",
  formatDetection: {
    telephone: false,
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
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/logo/logo-icon-neutral-192px.png", sizes: "192x192" }],
  },
  verification: {
    google: "K4QA6NDRDIiSri7kiKksMrQKzE1_cDSbLrztdWvjF3I",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets fullscreen use the whole iPhone screen; the layout keeps clear of it with safe-area insets.
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
