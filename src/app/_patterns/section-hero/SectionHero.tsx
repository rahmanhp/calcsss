import dynamic from "next/dynamic";
import styles from "./SectionHero.module.css";

const Calculator = dynamic(() => import("@/app/_patterns/calculator").then((mod) => mod.Calculator), {
  ssr: false,
});

interface SectionHeroProps {
  onCalculatorReady?: () => void;
  isPageRevealed?: boolean;
}

export default function SectionHero({ onCalculatorReady, isPageRevealed }: SectionHeroProps) {
  return (
    <main className={styles.section}>
      <h1 className={styles.visuallyHidden}>Simply. Calculate.</h1>
      <Calculator onReady={onCalculatorReady} isPageRevealed={isPageRevealed} />
    </main>
  );
}
