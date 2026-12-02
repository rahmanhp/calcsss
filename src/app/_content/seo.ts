import type { Metadata } from "next";
import { MODE_CONTENT } from "@/app/_content/modeContent";
import { getModeDefinition, type CalculatorMode } from "@/app/_utils/modes";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/app/_utils/site";

function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export function buildModeMetadata(mode: CalculatorMode): Metadata {
  const content = MODE_CONTENT[mode];
  const { path } = getModeDefinition(mode);
  const url = absoluteUrl(path);
  return {
    title: { absolute: content.title },
    description: content.description,
    keywords: content.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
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
export function buildModeJsonLd(mode: CalculatorMode) {
  const content = MODE_CONTENT[mode];
  const { path } = getModeDefinition(mode);
  const url = absoluteUrl(path);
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
      inLanguage: "en",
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
      inLanguage: "en",
    });
  } else {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: content.h1, item: url },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
