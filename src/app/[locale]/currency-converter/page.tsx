import { buildModeMetadata } from "@/app/_content/seo";
import { resolveLocale } from "@/app/_i18n/config";
import { ModePage } from "@/app/_patterns/mode-guide";

export async function generateMetadata({ params }: PageProps<"/[locale]/currency-converter">) {
  return buildModeMetadata("currency", resolveLocale((await params).locale));
}

export default async function Page({ params }: PageProps<"/[locale]/currency-converter">) {
  return <ModePage mode="currency" locale={resolveLocale((await params).locale)} />;
}
