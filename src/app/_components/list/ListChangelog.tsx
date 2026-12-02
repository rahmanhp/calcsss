import { formatShortDate, getCategoryTone, type ChangelogEntry } from "@/app/_utils/changelog";
import styles from "./ListChangelog.module.css";

interface ListChangelogProps {
  entries: ChangelogEntry[];
}

export function ListChangelog({ entries }: ListChangelogProps) {
  return (
    <ol className={styles.timeline}>
      {entries.map((entry, entryIndex) => (
        <li key={entry.version} className={styles.entry} data-latest={entryIndex === 0}>
          <span className={styles.dot} aria-hidden="true" />
          <div className={styles.entryHeader}>
            <h3 className={styles.version}>v{entry.version}</h3>
            <time className={styles.date} dateTime={entry.isoDate}>{formatShortDate(entry.isoDate)}</time>
            {entryIndex === 0 && <span className={styles.latest}>Latest</span>}
          </div>
          {entry.categories.map((category, categoryIndex) => {
            const { label, tone } = getCategoryTone(category.name);
            return (
              <div key={`${entry.version}-${categoryIndex}`} className={styles.category}>
                <h4 className={styles.categoryName} data-tone={tone}>{label}</h4>
                <ul className={styles.changes}>
                  {category.changes.map((change, changeIndex) => (
                    <li key={`${entry.version}-${categoryIndex}-${changeIndex}`}>{change}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </li>
      ))}
    </ol>
  );
}
