import { buildModeJsonLd } from "@/app/_content/seo";
import type { CalculatorMode } from "@/app/_utils/modes";
import ModeGuide from "./ModeGuide";

/** Body of each mode route: structured data + the server-rendered guide. */
export default function ModePage({ mode }: { mode: CalculatorMode }) {
  const jsonLd = JSON.stringify(buildModeJsonLd(mode)).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ModeGuide mode={mode} />
    </>
  );
}
