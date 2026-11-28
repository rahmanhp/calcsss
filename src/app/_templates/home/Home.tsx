"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { hasMinorOrMajorUpdate, type ChangelogEntry } from "@/app/_utils/changelog";
import { CardNotification } from "@/app/_components/card";
import { Dialog } from "@/app/_components/dialog";
import { ListChangelog } from "@/app/_components/list";
import { SinglePageNotice } from "@/app/_components/single-page-notice";
import { SnackbarProvider } from "@/app/_components/snackbar";
import { Footer } from "@/app/_patterns/footer";
import { Navbar } from "@/app/_patterns/navbar";
import { SectionHero } from "@/app/_patterns/section-hero";
import styles from "./Home.module.css";

const REVEAL_MOTION_DURATION = 0.15;

const LAST_SEEN_VERSION_KEY = "calcsss-last-seen-version";

interface HomeProps {
  currentVersion: string;
  changelogEntries: ChangelogEntry[];
}

export default function Home({ currentVersion, changelogEntries }: HomeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [isPageReady, setIsPageReady] = useState(false);
  const [isPageRevealed, setIsPageRevealed] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lastSeenVersion = localStorage.getItem(LAST_SEEN_VERSION_KEY);

    if (!lastSeenVersion) {
      localStorage.setItem(LAST_SEEN_VERSION_KEY, currentVersion);
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- The last-seen version is read after mount because the page is server-rendered (localStorage is client-only).
    setIsNotificationVisible(hasMinorOrMajorUpdate(currentVersion, lastSeenVersion));
  }, [currentVersion]);

  useLayoutEffect(() => {
    if (!isPageReady) return;
    const node = pageRef.current;
    if (!node) return;
    gsap.to(node, {
      opacity: 1,
      duration: REVEAL_MOTION_DURATION,
      ease: "none",
      onComplete: () => setIsPageRevealed(true),
    });
  }, [isPageReady]);

  useLayoutEffect(() => {
    document.body.style.overflow = isPageRevealed ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isPageRevealed]);

  const handleCalculatorReady = () => setIsPageReady(true);

  const handleOpenChangelog = () => setIsDialogOpen(true);
  const handleCloseChangelog = () => setIsDialogOpen(false);

  const handleDismissNotification = () => {
    localStorage.setItem(LAST_SEEN_VERSION_KEY, currentVersion);
    setIsNotificationVisible(false);
  };

  const handleSeeWhatsNew = () => {
    handleDismissNotification();
    handleOpenChangelog();
  };

  return (
    <div ref={pageRef} className={styles.pageReveal}>
      <SnackbarProvider>
        <Navbar onOpenChangelog={handleOpenChangelog} />
        <SectionHero onCalculatorReady={handleCalculatorReady} isPageRevealed={isPageRevealed} />
        <Footer onOpenChangelog={handleOpenChangelog} />
        {isNotificationVisible && (
          <CardNotification
            title="New update available"
            caption="We've made some improvements to Calcsss. Check what's new."
            label="See what's new"
            onClose={handleDismissNotification}
            onLabelClick={handleSeeWhatsNew}
          />
        )}
        <Suspense fallback={null}>
          <SinglePageNotice />
        </Suspense>
        {isDialogOpen && (
          <Dialog title="Changelog" onClose={handleCloseChangelog}>
            <ListChangelog entries={changelogEntries} />
          </Dialog>
        )}
      </SnackbarProvider>
    </div>
  );
}
