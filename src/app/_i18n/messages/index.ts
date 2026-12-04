import type { Locale } from "../config";
import { de } from "./de";
import { en, type Messages } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { hi } from "./hi";
import { id } from "./id";
import { ja } from "./ja";
import { pt } from "./pt";
import { ru } from "./ru";
import { zh } from "./zh";

/** Server side only: the root layout picks one and hands it to `I18nProvider`. */
export const MESSAGES: Record<Locale, Messages> = { en, id, zh, hi, es, fr, pt, ru, ja, de };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
