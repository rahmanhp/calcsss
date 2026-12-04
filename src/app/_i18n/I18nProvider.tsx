"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, format, LOCALE_DEFINITIONS, plural, type Locale, type PluralForms } from "./config";
import { en, type Messages } from "./messages/en";

interface I18nValue {
  locale: Locale;
  /** BCP 47 tag for Intl formatters. */
  intl: string;
  m: Messages;
  format: typeof format;
  plural: (forms: PluralForms, count: number) => string;
}

const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  intl: LOCALE_DEFINITIONS[DEFAULT_LOCALE].intl,
  m: en,
  format,
  plural: (forms, count) => plural(forms, count, DEFAULT_LOCALE),
});

/**
 * Hands the page's language and its interface text to client components. The root layout
 * passes only the current language's messages, so other languages never reach the browser.
 */
export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: ReactNode }) {
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      intl: LOCALE_DEFINITIONS[locale].intl,
      m: messages,
      format,
      plural: (forms, count) => plural(forms, count, locale),
    }),
    [locale, messages]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
