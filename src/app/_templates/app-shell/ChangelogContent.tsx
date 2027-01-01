"use client";

import { useEffect, useState } from "react";
import { ListChangelog } from "@/app/_components/list";
import { useI18n } from "@/app/_i18n";
import type { ChangelogEntry } from "@/app/_utils/changelog";
import styles from "./ChangelogContent.module.css";

type ChangelogState = { status: "loading" | "error" } | { status: "ready"; entries: ChangelogEntry[] };

/** Body of the changelog dialog. The entries load when it opens (`/changelog.json`), so no page carries them. */
export function ChangelogContent() {
  const { m } = useI18n();
  const [state, setState] = useState<ChangelogState>({ status: "loading" });
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/changelog.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<ChangelogEntry[]>;
      })
      .then((entries) => setState({ status: "ready", entries }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, [retryTick]);

  const retry = () => {
    setState({ status: "loading" });
    setRetryTick((tick) => tick + 1);
  };

  return (
    <div className={styles.content} aria-busy={state.status === "loading"}>
      {m.release.changelogNote && <p className={styles.note}>{m.release.changelogNote}</p>}
      {state.status === "ready" && <ListChangelog entries={state.entries} />}
      {state.status === "error" && (
        <p className={styles.error} role="alert">
          {m.release.changelogError}{" "}
          <button type="button" className={styles.retry} onClick={retry}>
            {m.common.retry}
          </button>
        </p>
      )}
    </div>
  );
}
