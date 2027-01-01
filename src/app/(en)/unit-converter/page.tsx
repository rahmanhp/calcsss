import { buildModeMetadata } from "@/app/_content/seo";
import { ModePage } from "@/app/_patterns/mode-guide";

export const metadata = buildModeMetadata("convert");

export default function Page() {
  return <ModePage mode="convert" locale="en" />;
}
