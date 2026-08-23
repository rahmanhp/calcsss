"use client";

import { useEffect, useRef, useState } from "react";
import { tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import styles from "./DisplayCalculator.module.css";

interface DisplayCalculatorProps {
  tokens: CalcToken[];
  result: string | null;
}

interface ExpressionRowProps {
  tokens: CalcToken[];
  variant: "active" | "history";
}

function ExpressionRow({ tokens, variant }: ExpressionRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const node = rowRef.current;
    if (!node) return;

    const checkOverflow = () => setIsOverflowing(node.scrollWidth > node.clientWidth);
    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(node);
    return () => observer.disconnect();
  }, [tokens]);

  const variantClassName = variant === "active" ? styles.rowActive : styles.rowHistory;

  return (
    <div className={styles.rowWrapper}>
      {isOverflowing && <div className={styles.gradient} />}
      <div
        ref={rowRef}
        className={`${styles.row} ${variantClassName}`}
        data-size={isOverflowing ? "small" : "default"}
      >
        {tokensToDisplayTokens(tokens).map((token, index) => (
          <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
            {token.text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DisplayCalculator({ tokens, result }: DisplayCalculatorProps) {
  return (
    <div className={styles.display}>
      {result !== null && <ExpressionRow tokens={tokens} variant="history" />}
      {result !== null ? (
        <span className={styles.result} aria-live="polite" aria-atomic="true">{result}</span>
      ) : (
        <ExpressionRow tokens={tokens} variant="active" />
      )}
    </div>
  );
}
