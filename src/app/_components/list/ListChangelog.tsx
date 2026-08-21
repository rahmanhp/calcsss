import type { ChangelogEntry } from "@/app/_utils/changelog";
import styles from "./ListChangelog.module.css";

interface ListChangelogProps {
  entries: ChangelogEntry[];
}

export function ListChangelog({ entries }: ListChangelogProps) {
  return (
    <ul className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.version} className={styles.entry}>
          <div className={styles.entryHeader}>
            <span className={styles.version}>v{entry.version}</span>
            <span className={styles.date}>{entry.date}</span>
          </div>
          <ul className={styles.changes}>
            {entry.changes.map((change, index) => (
              <li key={`${entry.version}-${index}`}>{change}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
