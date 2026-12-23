"use client";

import { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { FEEDBACK_URL, SUPPORT_URL } from "@/app/_utils/site";
import { LogoWordmark } from "@/app/_components/logo";
import { LanguageMenu } from "./LanguageMenu";
import { NavMenu } from "./NavMenu";
import { ReleaseBadge } from "./ReleaseBadge";
import styles from "./Navbar.module.css";
import { localizePath, useI18n } from "@/app/_i18n";

interface NavbarProps {
  version: string;
  releaseDate: string | null;
  onOpenChangelog: () => void;
}

export default function Navbar({ version, releaseDate, onOpenChangelog }: NavbarProps) {
  const { m, locale } = useI18n();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  // A zero-height marker above the sticky navbar: once it leaves the viewport the page has scrolled.
  // Works whichever element scrolls (the body here), without a scroll listener.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setIsScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
      <header className={styles.navbar} data-scrolled={isScrolled}>
        <div className={styles.brand}>
          <NextLink href={localizePath("/", locale)} className={styles.logoLink} aria-label={m.common.home}>
            <LogoWordmark />
          </NextLink>
          <ReleaseBadge version={version} isoDate={releaseDate} onOpenChangelog={onOpenChangelog} />
        </div>
        <nav className={styles.links} aria-label={m.nav.site}>
          <button type="button" className={`${styles.link} pressable`} aria-haspopup="dialog" onClick={onOpenChangelog}>
            {m.nav.changelog}
          </button>
          <a className={`${styles.link} pressable`} href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">
            {m.nav.feedback}
          </a>
          <a className={`${styles.link} pressable`} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
            {m.nav.support}
          </a>
          <LanguageMenu />
        </nav>
        <NavMenu onOpenChangelog={onOpenChangelog} />
      </header>
    </>
  );
}
