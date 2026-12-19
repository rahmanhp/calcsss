import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getModeContent } from "@/app/_content/modeContent";
import { LOCALES, LOCALE_DEFINITIONS, isLocale, resolveLocale } from "@/app/_i18n/config";
import { I18nProvider } from "@/app/_i18n/I18nProvider";
import { getMessages } from "@/app/_i18n/messages";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/app/_utils/site";
import "../globals.css";

/** Every language is built at build time; the proxy sends unprefixed (English) URLs here as `en`. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const content = getModeContent(resolveLocale((await params).locale)).standard;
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets fullscreen use the whole iPhone screen; the layout keeps clear of it with safe-area insets.
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#000000",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale: param } = await params;
  if (!isLocale(param)) notFound();
  const locale = param;
  return (
    <html lang={LOCALE_DEFINITIONS[locale].intl}>
      <body>
        {/* Only this language's messages reach the client bundle. */}
        <I18nProvider locale={locale} messages={getMessages(locale)}>
          {children}
        </I18nProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
