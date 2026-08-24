"use client";

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { formatResultString, tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import styles from "./DisplayCalculator.module.css";

const MOTION_DURATION = 0.05;

interface DisplayCalculatorProps {
  tokens: CalcToken[];
  result: string | null;
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | null;
  resultExitSignal: number;
  onResultExitComplete: () => void;
}

interface ExpressionRowProps {
  tokens: CalcToken[];
  variant: "active" | "history";
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | null;
}

const ExpressionRow = forwardRef<HTMLDivElement, ExpressionRowProps>(function ExpressionRow(
  { tokens, variant, reuseSignal, clearSignal, clearType },
  forwardedRef
) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [displayTokens, setDisplayTokens] = useState(tokens);
  const prevTokensRef = useRef(tokens);
  const prevReuseSignalRef = useRef(reuseSignal);
  const prevClearSignalRef = useRef(clearSignal);

  useImperativeHandle(forwardedRef, () => wrapperRef.current as HTMLDivElement);

  useLayoutEffect(() => {
    const node = rowRef.current;
    if (!node) return;

    const checkOverflow = () => setIsOverflowing(node.scrollWidth > node.clientWidth);
    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(node);
    return () => observer.disconnect();
  }, [displayTokens]);

  const pendingAnimationRef = useRef<"append" | "reuse" | null>(null);

  useLayoutEffect(() => {
    const prevTokens = prevTokensRef.current;
    const isClearTriggered = clearSignal !== prevClearSignalRef.current;
    prevClearSignalRef.current = clearSignal;

    const node = rowRef.current;

    if (isClearTriggered && node && displayTokens.length > 0) {
      const exitTarget = clearType === "CE" ? node.lastElementChild : node;
      if (exitTarget) {
        gsap.to(exitTarget, {
          x: 12,
          opacity: 0,
          duration: MOTION_DURATION,
          ease: "none",
          onComplete: () => {
            flushSync(() => setDisplayTokens(tokens));
            gsap.set(exitTarget, { clearProps: "x,opacity" });
          },
        });
      } else {
        setDisplayTokens(tokens);
      }
      pendingAnimationRef.current = null;
      prevTokensRef.current = tokens;
      return;
    }

    const isReuse = variant === "active" && reuseSignal !== prevReuseSignalRef.current;
    prevReuseSignalRef.current = reuseSignal;

    const lastPrev = prevTokens[prevTokens.length - 1];
    const lastCurrent = tokens[tokens.length - 1];
    const isAppend = tokens.length > prevTokens.length;
    const isLastTokenEdited =
      tokens.length === prevTokens.length && !!lastCurrent && !!lastPrev && lastCurrent.value !== lastPrev.value;
    prevTokensRef.current = tokens;

    if (variant === "active" && isReuse) {
      pendingAnimationRef.current = "reuse";
    } else if (variant === "active" && (isAppend || isLastTokenEdited)) {
      pendingAnimationRef.current = "append";
    } else {
      pendingAnimationRef.current = null;
    }

    setDisplayTokens(tokens);
  }, [tokens, variant, reuseSignal, clearSignal, clearType]);

  useLayoutEffect(() => {
    const pending = pendingAnimationRef.current;
    pendingAnimationRef.current = null;
    if (!pending) return;

    const node = rowRef.current;
    if (!node) return;

    if (pending === "reuse") {
      gsap.fromTo(node, { x: 12, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" });
      return;
    }

    const targetToken = node.lastElementChild;
    if (!targetToken) return;
    gsap.fromTo(targetToken, { x: 12, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" });
  }, [displayTokens]);

  const variantClassName = variant === "active" ? styles.rowActive : styles.rowHistory;

  return (
    <div ref={wrapperRef} className={styles.rowWrapper}>
      {isOverflowing && <div className={styles.gradient} />}
      <div
        ref={rowRef}
        className={`${styles.row} ${variantClassName}`}
        style={{ "--row-transition-duration": `${MOTION_DURATION}s` } as React.CSSProperties}
      >
        {tokensToDisplayTokens(displayTokens).map((token, index) => (
          <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
            {token.text}
          </span>
        ))}
      </div>
    </div>
  );
});

export function DisplayCalculator({
  tokens,
  result,
  reuseSignal,
  clearSignal,
  clearType,
  resultExitSignal,
  onResultExitComplete,
}: DisplayCalculatorProps) {
  const rowWrapperRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLSpanElement>(null);
  const prevRowTopRef = useRef<number | null>(null);
  const prevResultRef = useRef<string | null>(null);
  const prevResultExitSignalRef = useRef(resultExitSignal);

  useLayoutEffect(() => {
    const node = rowWrapperRef.current;
    if (!node) return;

    const currentTop = node.getBoundingClientRect().top;
    if (prevRowTopRef.current !== null && prevRowTopRef.current !== currentTop) {
      gsap.fromTo(
        node,
        { y: prevRowTopRef.current - currentTop },
        { y: 0, duration: MOTION_DURATION, ease: "none" }
      );
    }
    prevRowTopRef.current = currentTop;
  }, [result]);

  useLayoutEffect(() => {
    const isResultExitTriggered = resultExitSignal !== prevResultExitSignalRef.current;
    prevResultExitSignalRef.current = resultExitSignal;
    if (!isResultExitTriggered) return;

    const node = resultRef.current;
    if (!node) {
      onResultExitComplete();
      return;
    }
    gsap.to(node, {
      x: 12,
      opacity: 0,
      duration: MOTION_DURATION,
      ease: "none",
       onComplete: () => {
        onResultExitComplete();
      },
    });
  }, [resultExitSignal, onResultExitComplete]);

  useLayoutEffect(() => {
    const isNewResult = result !== null && result !== prevResultRef.current;
    prevResultRef.current = result;
    if (!isNewResult) return;

    const node = resultRef.current;
    if (!node) return;
    gsap.fromTo(
      node,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" }
    );
  }, [result]);

  return (
    <div className={styles.display}>
      <ExpressionRow
        ref={rowWrapperRef}
        tokens={tokens}
        variant={result !== null ? "history" : "active"}
        reuseSignal={reuseSignal}
        clearSignal={clearSignal}
        clearType={clearType}
      />
      {result !== null && (
        <span ref={resultRef} className={styles.result} aria-live="polite" aria-atomic="true">
          {formatResultString(result)}
        </span>
      )}
    </div>
  );
}
