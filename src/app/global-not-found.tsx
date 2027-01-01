import type { Metadata } from "next";
import { LOCALES, LOCALE_DEFINITIONS, type Locale } from "@/app/_i18n/config";
import { MESSAGES } from "@/app/_i18n/messages";
import { NotFoundPage, type NotFoundMessages } from "@/app/_patterns/not-found";
import { siteViewport } from "@/app/_templates/site-layout";
import "./globals.css";

// Next.js adds `noindex` by itself; the title follows the language, so NotFoundPage sets it.
export const metadata: Metadata = {
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
};

export const viewport = siteViewport;

const messages = Object.fromEntries(
  LOCALES.map((locale) => {
    const { notFound, common, modes } = MESSAGES[locale];
    return [locale, { ...notFound, home: common.home, modes }];
  })
) as Record<Locale, NotFoundMessages>;

/** The one 404 page (`out/404.html`). It stands outside both root layouts, so it brings its own <html>. */
export default function GlobalNotFound() {
  return (
    <html lang={LOCALE_DEFINITIONS.en.intl} suppressHydrationWarning>
      <body>
        <NotFoundPage messages={messages} />
      </body>
    </html>
  );
}
