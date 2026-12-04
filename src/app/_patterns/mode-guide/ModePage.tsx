import { buildModeJsonLd } from "@/app/_content/seo";
import type { Locale } from "@/app/_i18n/config";
import type { CalculatorMode } from "@/app/_utils/modes";
import ModeGuide from "./ModeGuide";

/** Body of each mode route: structured data + the server-rendered guide, in the page's language. */
export default function ModePage({ mode, locale }: { mode: CalculatorMode; locale: Locale }) {
  const jsonLd = JSON.stringify(buildModeJsonLd(mode, locale)).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ModeGuide mode={mode} locale={locale} />
    </>
  );
}
