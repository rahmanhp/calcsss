import { buildModeMetadata } from "@/app/_content/seo";
import { resolveLocale } from "@/app/_i18n/config";
import { ModePage } from "@/app/_patterns/mode-guide";

export async function generateMetadata({ params }: PageProps<"/[locale]/date-calculator">) {
  return buildModeMetadata("date", resolveLocale((await params).locale));
}

export default async function Page({ params }: PageProps<"/[locale]/date-calculator">) {
  return <ModePage mode="date" locale={resolveLocale((await params).locale)} />;
}
