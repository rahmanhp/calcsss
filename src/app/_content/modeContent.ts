import type { CalculatorMode } from "@/app/_utils/modes";
import type { Locale } from "@/app/_i18n/config";
import { en } from "./locales/en";
import { id } from "./locales/id";
import { zh } from "./locales/zh";
import { hi } from "./locales/hi";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { pt } from "./locales/pt";
import { ru } from "./locales/ru";
import { ja } from "./locales/ja";
import { de } from "./locales/de";

/**
 * Server-rendered guide content for each mode's page. This is what search engines read
 * (the calculator itself renders on the client), so it describes each tool in detail.
 * One file per language in `./locales/`; numbers in examples keep the en-US format the app uses.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContentTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface ModeContent {
  mode: CalculatorMode;
  /** <title> — the layout appends nothing, so include the brand. */
  title: string;
  description: string;
  keywords: string[];
  h1: string;
  intro: string[];
  steps: { title: string; items: string[] };
  features: { title: string; items: { name: string; text: string }[] };
  shortcuts?: { keys: string; action: string }[];
  tables: ContentTable[];
  faqs: FaqItem[];
}

export type ModeContentSet = Record<CalculatorMode, ModeContent>;

const MODE_CONTENT: Record<Locale, ModeContentSet> = { en, id, zh, hi, es, fr, pt, ru, ja, de };

export function getModeContent(locale: Locale): ModeContentSet {
  return MODE_CONTENT[locale];
}
