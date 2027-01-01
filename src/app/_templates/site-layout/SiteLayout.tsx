import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getModeContent } from "@/app/_content/modeContent";
import { LOCALE_DEFINITIONS, type Locale } from "@/app/_i18n/config";
import { I18nProvider } from "@/app/_i18n/I18nProvider";
import { getMessages } from "@/app/_i18n/messages";
import { AppShell } from "@/app/_templates/app-shell";
import { getCurrentRelease } from "@/app/_utils/changelogFile";
import { KEYBOARD_SCRIPT } from "@/app/_utils/keyboard";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/app/_utils/site";
import "../../globals.css";

/** Site-wide metadata in one language; each mode page adds its own title, canonical and alternates. */
export function buildSiteMetadata(locale: Locale): Metadata {
  const content = getModeContent(locale).standard;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: content.title,
      template: `%s | ${SITE_NAME}`,
    },
    description: content.description,
    applicationName: SITE_NAME,
    // iOS pre-fills the Home Screen name from this tag; without it Safari falls back to the long page title.
    appleWebApp: {
      title: SITE_NAME,
    },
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
}

/** Viewport of every page. */
export const siteViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets fullscreen use the whole iPhone screen; the layout keeps clear of it with safe-area insets.
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#000000",
};

/**
 * The root layout of every page. English (`(en)/layout.tsx`, unprefixed URLs) and the other languages
 * (`[locale]/layout.tsx`) both render it, so the static export has one plain file per URL.
 * The app shell sits here, so the calculator (expression, memory and history) stays mounted while switching modes.
 */
export function SiteLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
  const release = getCurrentRelease();
  return (
    // The keyboard script sets `data-kbd` before React takes over.
    <html lang={LOCALE_DEFINITIONS[locale].intl} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: KEYBOARD_SCRIPT }} />
      </head>
      <body>
        {/* Only this language's messages reach the client bundle. */}
        <I18nProvider locale={locale} messages={getMessages(locale)}>
          <AppShell
            version={release.version}
            releaseDate={release.isoDate}
            copyrightYear={(release.isoDate ?? new Date().toISOString()).slice(0, 4)}
          >
            {children}
          </AppShell>
        </I18nProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
