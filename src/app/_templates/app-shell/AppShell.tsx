"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import type { ChangelogEntry } from "@/app/_utils/changelog";
import { useFullscreen } from "@/app/_hooks/useFullscreen";
import { getModeDefinition, getModeFromPathname, type CalculatorMode } from "@/app/_utils/modes";
import { Dialog } from "@/app/_components/dialog";
import { ListChangelog } from "@/app/_components/list";
import { Footer } from "@/app/_patterns/footer";
import { Navbar } from "@/app/_patterns/navbar";
import styles from "./AppShell.module.css";
import { localizePath } from "@/app/_i18n";
import { useI18n } from "@/app/_i18n";

// The calculator reads LocalStorage (history, memory) on first render, so it only renders
// on the client. The guide under it is server-rendered for search engines.
const Calculator = dynamic(() => import("@/app/_patterns/calculator/Calculator"), { ssr: false });

const REVEAL_MOTION_DURATION = 0.15;

interface AppShellProps {
  version: string;
  releaseDate: string | null;
  changelogEntries: ChangelogEntry[];
  children: ReactNode;
}

export default function AppShell({ version, releaseDate, changelogEntries, children }: AppShellProps) {
  const { m, locale } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const mode = getModeFromPathname(pathname);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCalculatorReady, setIsCalculatorReady] = useState(false);
  const [isCalculatorRevealed, setIsCalculatorRevealed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  useLayoutEffect(() => {
    if (!isCalculatorReady) return;
    const node = stageRef.current;
    if (!node) return;
    gsap.to(node, {
      opacity: 1,
      duration: REVEAL_MOTION_DURATION,
      ease: "none",
      onComplete: () => setIsCalculatorRevealed(true),
    });
  }, [isCalculatorReady]);

  const handleCalculatorReady = useCallback(() => setIsCalculatorReady(true), []);

  const handleModeChange = useCallback(
    (nextMode: CalculatorMode) => {
      const path = localizePath(getModeDefinition(nextMode).path, locale);
      if (path !== pathname) router.push(path, { scroll: false });
    },
    [locale, pathname, router]
  );

  return (
    <div className={styles.appShell} data-fullscreen={isFullscreen}>
      <a href="#calculator-panel" className={styles.skipLink}>{m.common.skipToCalculator}</a>
      {!isFullscreen && (
        <Navbar version={version} releaseDate={releaseDate} onOpenChangelog={() => setIsDialogOpen(true)} />
      )}
      <main className={styles.main}>
        <div ref={stageRef} className={styles.stage}>
          <Calculator
            mode={mode}
            onModeChange={handleModeChange}
            onReady={handleCalculatorReady}
            isPageRevealed={isCalculatorRevealed}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
          />
        </div>
        {/* Kept in the page (and in the server HTML) while hidden, so search engines still read the guide. */}
        <div hidden={isFullscreen}>{children}</div>
      </main>
      {!isFullscreen && <Footer />}
      {isDialogOpen && (
        <Dialog title={m.nav.changelog} subtitle={m.release.changelogSubtitle} onClose={() => setIsDialogOpen(false)}>
          {m.release.changelogNote && <p className={styles.changelogNote}>{m.release.changelogNote}</p>}
          <ListChangelog entries={changelogEntries} />
        </Dialog>
      )}
    </div>
  );
}
