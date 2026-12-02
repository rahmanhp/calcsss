import NextLink from "next/link";
import { MODE_CONTENT } from "@/app/_content/modeContent";
import { MODES, type CalculatorMode } from "@/app/_utils/modes";
import styles from "./ModeGuide.module.css";

const TOOL_SUMMARIES: Record<CalculatorMode, string> = {
  standard: "Everyday math with live preview, percentages and memory.",
  scientific: "Trigonometry, logarithms, powers, roots and factorials.",
  convert: "Length, weight, temperature, area, volume, speed, data, time.",
  currency: "30+ currencies with daily reference rates.",
  date: "Days between dates, or add and subtract from a date.",
};

/** Server-rendered guide under the calculator: the page's H1, how-to, reference tables and FAQ. */
export default function ModeGuide({ mode }: { mode: CalculatorMode }) {
  const content = MODE_CONTENT[mode];

  return (
    <article className={styles.guide} aria-labelledby="guide-title">
      <header className={styles.hero}>
        <h1 id="guide-title" className={styles.h1}>{content.h1}</h1>
        {content.intro.map((paragraph) => (
          <p key={paragraph} className={styles.lead}>{paragraph}</p>
        ))}
      </header>

      <div className={styles.columns}>
        <section className={styles.section} aria-labelledby="guide-steps">
          <h2 id="guide-steps" className={styles.h2}>{content.steps.title}</h2>
          <ol className={styles.steps}>
            {content.steps.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="guide-features">
          <h2 id="guide-features" className={styles.h2}>{content.features.title}</h2>
          <dl className={styles.features}>
            {content.features.items.map((item) => (
              <div key={item.name} className={styles.feature}>
                <dt>{item.name}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {content.tables.map((table) => (
        <section key={table.caption} className={styles.section}>
          {/* Scrolls sideways on narrow screens, so it must be reachable by keyboard. */}
          <div className={styles.tableWrap} role="region" aria-label={table.caption} tabIndex={0}>
            <table className={styles.table}>
              <caption>{table.caption}</caption>
              <thead>
                <tr>
                  {table.columns.map((column) => (
                    <th key={column} scope="col">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row.join("|")}>
                    {row.map((cell, index) =>
                      index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index}>{cell}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {content.shortcuts && content.shortcuts.length > 0 && (
        <section className={styles.section} aria-labelledby="guide-shortcuts">
          <h2 id="guide-shortcuts" className={styles.h2}>Keyboard shortcuts</h2>
          <ul className={styles.shortcuts}>
            {content.shortcuts.map((shortcut) => (
              <li key={shortcut.keys}>
                <kbd>{shortcut.keys}</kbd>
                <span>{shortcut.action}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section} aria-labelledby="guide-faq">
        <h2 id="guide-faq" className={styles.h2}>Frequently asked questions</h2>
        <div className={styles.faqs}>
          {content.faqs.map((faq) => (
            <details key={faq.question} className={styles.faq}>
              <summary>
                <h3>{faq.question}</h3>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className={styles.section} aria-labelledby="guide-tools">
        <h2 id="guide-tools" className={styles.h2}>More free tools in Calcsss</h2>
        <ul className={styles.tools}>
          {MODES.filter((definition) => definition.id !== mode).map((definition) => (
            <li key={definition.id}>
              <NextLink href={definition.path} className={styles.tool} scroll>
                <span className={styles.toolName}>{MODE_CONTENT[definition.id].h1}</span>
                <span className={styles.toolText}>{TOOL_SUMMARIES[definition.id]}</span>
              </NextLink>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
