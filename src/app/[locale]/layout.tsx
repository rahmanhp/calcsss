import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, isLocale, resolveLocale } from "@/app/_i18n/config";
import { SiteLayout, buildSiteMetadata, siteViewport } from "@/app/_templates/site-layout";

export const viewport = siteViewport;

/** Only the nine prefixed languages are built; English has its own unprefixed pages in `(en)`. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  return buildSiteMetadata(resolveLocale((await params).locale));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SiteLayout locale={locale}>{children}</SiteLayout>;
}
