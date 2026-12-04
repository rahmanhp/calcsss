/**
 * The ten languages Calcsss speaks. English is the default and keeps the unprefixed URLs
 * (`/`, `/scientific-calculator`); every other language lives under its code (`/id/…`).
 * Safe to import from server and client code.
 */
export const LOCALES = ["en", "id", "zh", "hi", "es", "fr", "pt", "ru", "ja", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleDefinition {
  code: Locale;
  /** Name in the language itself, as the switcher lists it. */
  name: string;
  /** Name in English, for screen readers and docs. */
  englishName: string;
  /** BCP 47 tag for Intl formatting and `hreflang`. */
  intl: string;
  /** Open Graph locale. */
  ogLocale: string;
}

export const LOCALE_DEFINITIONS: Record<Locale, LocaleDefinition> = {
  en: { code: "en", name: "English", englishName: "English", intl: "en-US", ogLocale: "en_US" },
  id: { code: "id", name: "Bahasa Indonesia", englishName: "Indonesian", intl: "id-ID", ogLocale: "id_ID" },
  zh: { code: "zh", name: "简体中文", englishName: "Chinese (Simplified)", intl: "zh-CN", ogLocale: "zh_CN" },
  hi: { code: "hi", name: "हिन्दी", englishName: "Hindi", intl: "hi-IN", ogLocale: "hi_IN" },
  es: { code: "es", name: "Español", englishName: "Spanish", intl: "es-ES", ogLocale: "es_ES" },
  fr: { code: "fr", name: "Français", englishName: "French", intl: "fr-FR", ogLocale: "fr_FR" },
  pt: { code: "pt", name: "Português", englishName: "Portuguese", intl: "pt-BR", ogLocale: "pt_BR" },
  ru: { code: "ru", name: "Русский", englishName: "Russian", intl: "ru-RU", ogLocale: "ru_RU" },
  ja: { code: "ja", name: "日本語", englishName: "Japanese", intl: "ja-JP", ogLocale: "ja_JP" },
  de: { code: "de", name: "Deutsch", englishName: "German", intl: "de-DE", ogLocale: "de_DE" },
};

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/** A route's `[locale]` param; anything unknown falls back to English. */
export function resolveLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** `/id/unit-converter` → `id`; anything without a known prefix is English. */
export function getLocaleFromPathname(pathname: string | null): Locale {
  const segment = pathname?.split("/")[1];
  return isLocale(segment) && segment !== DEFAULT_LOCALE ? segment : DEFAULT_LOCALE;
}

/** `/id/unit-converter` → `/unit-converter`, `/id` → `/`. */
export function stripLocale(pathname: string): string {
  const segment = pathname.split("/")[1];
  if (!isLocale(segment)) return pathname || "/";
  const rest = pathname.slice(segment.length + 1);
  return rest === "" ? "/" : rest;
}

/** Adds the locale prefix to an unprefixed path: (`/unit-converter`, `id`) → `/id/unit-converter`. */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Replaces `{name}` placeholders: format("{n} days", { n: 3 }) → "3 days". */
export function format(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Picks the plural form for `count` (Russian has one/few/many, Japanese only other) and fills `{n}`. */
export function plural(forms: PluralForms, count: number, locale: Locale): string {
  const rule = new Intl.PluralRules(LOCALE_DEFINITIONS[locale].intl).select(count);
  const template = forms[rule] ?? forms.other;
  return format(template, { n: count.toLocaleString(LOCALE_DEFINITIONS[locale].intl) });
}
