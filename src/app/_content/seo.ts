import type { Metadata } from "next";
import { getModeContent } from "@/app/_content/modeContent";
import { DEFAULT_LOCALE, LOCALES, LOCALE_DEFINITIONS, localizePath, type Locale } from "@/app/_i18n/config";
import { getModeDefinition, type CalculatorMode } from "@/app/_utils/modes";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/app/_utils/site";

/** Absolute URL of a page in a language: (`/unit-converter`, `id`) → `https://…/id/unit-converter`. */
export function absoluteUrl(path: string, locale: Locale = DEFAULT_LOCALE): string {
  const localized = localizePath(path, locale);
  return localized === "/" ? SITE_URL : `${SITE_URL}${localized}`;
}

/** hreflang map for a page: every language plus `x-default` (English). */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) languages[locale] = absoluteUrl(path, locale);
  languages["x-default"] = absoluteUrl(path, DEFAULT_LOCALE);
  return languages;
}

export function buildModeMetadata(mode: CalculatorMode, locale: Locale = DEFAULT_LOCALE): Metadata {
  const content = getModeContent(locale)[mode];
  const { path } = getModeDefinition(mode);
  const url = absoluteUrl(path, locale);
  return {
    title: { absolute: content.title },
    description: content.description,
    keywords: content.keywords,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      locale: LOCALE_DEFINITIONS[locale].ogLocale,
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => LOCALE_DEFINITIONS[other].ogLocale),
      url,
      siteName: SITE_NAME,
      title: content.title,
      description: content.description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: content.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: ["/og-image.png"],
    },
  };
}

/** WebApplication + FAQPage (+ BreadcrumbList on sub-pages), as one @graph. */
export function buildModeJsonLd(mode: CalculatorMode, locale: Locale = DEFAULT_LOCALE) {
  const content = getModeContent(locale)[mode];
  const { path } = getModeDefinition(mode);
  const url = absoluteUrl(path, locale);
  const home = absoluteUrl("/", locale);
  const inLanguage = LOCALE_DEFINITIONS[locale].intl;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: mode === "standard" ? SITE_NAME : `${content.h1} — ${SITE_NAME}`,
      url,
      description: content.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage,
      isAccessibleForFree: true,
      featureList: content.features.items.map((item) => item.name),
      author: { "@type": "Person", name: AUTHOR_NAME },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: content.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ];

  if (mode === "standard") {
    graph.push({
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: LOCALES.map((code) => LOCALE_DEFINITIONS[code].intl),
    });
  } else {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: home },
        { "@type": "ListItem", position: 2, name: content.h1, item: url },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
