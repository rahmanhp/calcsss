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
            <span className={styles.version}>Version {entry.version}</span>
            <span className={styles.date}>{entry.date}</span>
          </div>
          <div className={styles.categoryGroup}>
            {entry.categories.map((category, categoryIndex) => (
              <div key={`${entry.version}-${categoryIndex}`} className={styles.category}>
                <span className={styles.categoryName}>{category.name}:</span>
                <ul className={styles.changes}>
                  {category.changes.map((change, changeIndex) => (
                    <li key={`${entry.version}-${categoryIndex}-${changeIndex}`}>{change}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
