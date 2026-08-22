"use client";

import { Suspense, useEffect, useState } from "react";
import { hasMinorOrMajorUpdate, type ChangelogEntry } from "@/app/_utils/changelog";
import { CardNotification } from "@/app/_components/card";
import { Dialog } from "@/app/_components/dialog";
import { ListChangelog } from "@/app/_components/list";
import { SinglePageNotice } from "@/app/_components/single-page-notice";
import { SnackbarProvider } from "@/app/_components/snackbar";
import { Footer } from "@/app/_patterns/footer";
import { Navbar } from "@/app/_patterns/navbar";
import { SectionHero } from "@/app/_patterns/section-hero";

const LAST_SEEN_VERSION_KEY = "calcsss-last-seen-version";

interface HomeProps {
  currentVersion: string;
  changelogEntries: ChangelogEntry[];
}

export default function Home({ currentVersion, changelogEntries }: HomeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);

  useEffect(() => {
    const lastSeenVersion = localStorage.getItem(LAST_SEEN_VERSION_KEY);

    if (!lastSeenVersion) {
      localStorage.setItem(LAST_SEEN_VERSION_KEY, currentVersion);
      return;
    }

    setIsNotificationVisible(hasMinorOrMajorUpdate(currentVersion, lastSeenVersion));
  }, [currentVersion]);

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
    <SnackbarProvider>
      <Navbar />
      <SectionHero />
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
  );
}
