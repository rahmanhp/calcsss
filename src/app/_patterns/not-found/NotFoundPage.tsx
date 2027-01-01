"use client";

import { useEffect, useSyncExternalStore } from "react";
import NextLink from "next/link";
import { LogoWordmark } from "@/app/_components/logo";
import { DEFAULT_LOCALE, LOCALE_DEFINITIONS, getLocaleFromPathname, localizePath, type Locale } from "@/app/_i18n/config";
import type { Messages } from "@/app/_i18n/messages/en";
import { MODES } from "@/app/_utils/modes";
import { SITE_NAME } from "@/app/_utils/site";
import styles from "./NotFoundPage.module.css";

export type NotFoundMessages = Messages["notFound"] & { home: string; modes: Messages["modes"] };

const subscribe = () => () => {};

/**
 * The static host answers every unknown URL with one file, `404.html`: complete in English without JavaScript, then
 * switched to the language of the URL (`/id/…`) in the browser.
 */
export function NotFoundPage({ messages }: { messages: Record<Locale, NotFoundMessages> }) {
  const locale = useSyncExternalStore(
    subscribe,
    () => getLocaleFromPathname(window.location.pathname),
    () => DEFAULT_LOCALE
  );
  const m = messages[locale];

  useEffect(() => {
    document.documentElement.lang = LOCALE_DEFINITIONS[locale].intl;
  }, [locale]);

  return (
    <main className={styles.notFound}>
      <title>{`${m.metaTitle} | ${SITE_NAME}`}</title>
      <NextLink href={localizePath("/", locale)} aria-label={m.home}>
        <LogoWordmark />
      </NextLink>
      <h1 className={styles.title}>{m.title}</h1>
      <p className={styles.text}>{m.text}</p>
      <ul className={styles.links}>
        {MODES.map((definition) => (
          <li key={definition.id}>
            <NextLink href={localizePath(definition.path, locale)} className={styles.link}>
              {m.modes[definition.id]}
            </NextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
