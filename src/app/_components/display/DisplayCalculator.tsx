"use client";

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Flip } from "gsap/Flip";
import gsap from "gsap";
import { useIsMobileOrTabletDevice } from "@/app/_hooks/useIsMobileOrTabletDevice";
import { formatResultString, tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import { MOTION_DURATION } from "@/app/_utils/motion";
import styles from "./DisplayCalculator.module.css";
import { useI18n } from "@/app/_i18n";

gsap.registerPlugin(Flip);

function pickEditableCharTarget(tokenNode: Element | null | undefined, text: string): Element | null | undefined {
  if (!tokenNode) return tokenNode;
  const isNegativePlaceholder = /^\(-.*\)$/.test(text);
  const targetIndex = tokenNode.children.length - (isNegativePlaceholder ? 2 : 1);
  return tokenNode.children[targetIndex] ?? tokenNode.lastElementChild;
}

function pickSignWrapperTargets(tokenNode: Element | null | undefined): Element[] {
  if (!tokenNode || tokenNode.children.length < 3) return [];
  const children = Array.from(tokenNode.children);
  return [children[0], children[1], children[children.length - 1]];
}

function isSignToggleEdit(prevText: string, nextText: string): boolean {
  const prevIsNegative = /^\(-.*\)$/.test(prevText);
  const nextIsNegative = /^\(-.*\)$/.test(nextText);
  if (prevIsNegative === nextIsNegative) return false;
  const prevDigits = (prevIsNegative ? prevText.slice(2, -1) : prevText).replace(/,/g, "");
  const nextDigits = (nextIsNegative ? nextText.slice(2, -1) : nextText).replace(/,/g, "");
  return prevDigits === nextDigits;
}

interface DisplayCalculatorProps {
  tokens: CalcToken[];
  result: string | null;
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | "Backspace" | null;
  resultExitSignal: number;
  onResultExitComplete: () => void;
}

interface ExpressionRowProps {
  tokens: CalcToken[];
  variant: "active" | "history";
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | "Backspace" | null;
}

const ExpressionRow = forwardRef<HTMLDivElement, ExpressionRowProps>(function ExpressionRow(
  { tokens, variant, reuseSignal, clearSignal, clearType },
  forwardedRef
) {
  const isMobileOrTablet = useIsMobileOrTabletDevice();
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

  const pendingAnimationRef = useRef<"append-token" | "append-char" | "reuse" | null>(null);
  const pendingPrevLastValueRef = useRef<string | null>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);

  useLayoutEffect(() => {
    const prevTokens = prevTokensRef.current;
    const isClearTriggered = clearSignal !== prevClearSignalRef.current;
    prevClearSignalRef.current = clearSignal;

    const node = rowRef.current;

    if (isClearTriggered && node && displayTokens.length > 0) {
      if (isMobileOrTablet) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- displayTokens intentionally lags the tokens prop so exit animations can run before the DOM changes.
        setDisplayTokens(tokens);
        pendingAnimationRef.current = null;
        prevTokensRef.current = tokens;
        return;
      }
      const lastTokenNode = node.lastElementChild;
      const isBackspacePartialEdit = clearType === "Backspace" && tokens.length === displayTokens.length;
      const lastDisplayToken = tokensToDisplayTokens(displayTokens)[displayTokens.length - 1];
      const exitTarget = clearType === "C"
        ? node
        : isBackspacePartialEdit
          ? pickEditableCharTarget(lastTokenNode, lastDisplayToken.text)
          : lastTokenNode;
      if (exitTarget) {
        const flipState = isBackspacePartialEdit
          ? Flip.getState(Array.from(node.children).slice(0, -1))
          : null;
        gsap.to(exitTarget, {
          x: 12,
          opacity: 0,
          duration: MOTION_DURATION,
          ease: "none",
          onComplete: () => {
            flushSync(() => setDisplayTokens(tokens));
            gsap.set(exitTarget, { clearProps: "x,opacity" });
            if (flipState) {
              Flip.from(flipState, { duration: MOTION_DURATION, ease: "none" });
            }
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
    const isSignToggleToPositive =
      variant === "active" &&
      isLastTokenEdited &&
      !!lastPrev &&
      !!lastCurrent &&
      isSignToggleEdit(lastPrev.value, lastCurrent.value) &&
      /^\(-.*\)$/.test(lastPrev.value);
    prevTokensRef.current = tokens;

    if (isSignToggleToPositive && node && !isMobileOrTablet) {
      const lastTokenNode = node.lastElementChild;
      const wrapperTargets = pickSignWrapperTargets(lastTokenNode);
      if (wrapperTargets.length > 0) {
        gsap.to(wrapperTargets, {
          x: 12,
          opacity: 0,
          duration: MOTION_DURATION,
          ease: "none",
          onComplete: () => {
            flushSync(() => setDisplayTokens(tokens));
            gsap.set(wrapperTargets, { clearProps: "x,opacity" });
          },
        });
        pendingAnimationRef.current = null;
        return;
      }
    }

    if (isMobileOrTablet) {
      pendingAnimationRef.current = null;
      flipStateRef.current = null;
    } else if (variant === "active" && isReuse) {
      pendingAnimationRef.current = "reuse";
      flipStateRef.current = null;
    } else if (variant === "active" && isAppend) {
      pendingAnimationRef.current = "append-token";
      flipStateRef.current = node ? Flip.getState(Array.from(node.children)) : null;
    } else if (variant === "active" && isLastTokenEdited) {
      pendingAnimationRef.current = "append-char";
      pendingPrevLastValueRef.current = lastPrev.value;
      flipStateRef.current = node ? Flip.getState(Array.from(node.children).slice(0, -1)) : null;
    } else {
      pendingAnimationRef.current = null;
      flipStateRef.current = null;
    }

    setDisplayTokens(tokens);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- displayTokens is read as the previous animation snapshot; re-running on it would replay the transition.
  }, [tokens, variant, reuseSignal, clearSignal, clearType, isMobileOrTablet]);

  useLayoutEffect(() => {
    const pending = pendingAnimationRef.current;
    pendingAnimationRef.current = null;
    const flipState = flipStateRef.current;
    flipStateRef.current = null;
    if (!pending || isMobileOrTablet) return;

    const node = rowRef.current;
    if (!node) return;

    if (pending === "reuse") {
      gsap.fromTo(node, { x: 12, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" });
      return;
    }

    if (flipState) {
      Flip.from(flipState, { duration: MOTION_DURATION, ease: "none" });
    }

    const lastTokenNode = node.lastElementChild;
    if (!lastTokenNode) return;
    const lastDisplayToken = tokensToDisplayTokens(displayTokens)[displayTokens.length - 1];
    const prevLastValue = pendingPrevLastValueRef.current;
    pendingPrevLastValueRef.current = null;
    const isSignToggleToNegative =
      pending === "append-char" && prevLastValue !== null && isSignToggleEdit(prevLastValue, lastDisplayToken.text);
    const wrapperTargets = isSignToggleToNegative ? pickSignWrapperTargets(lastTokenNode) : [];
    const target =
      wrapperTargets.length > 0
        ? wrapperTargets
        : pending === "append-char"
          ? pickEditableCharTarget(lastTokenNode, lastDisplayToken.text) ?? lastTokenNode
          : lastTokenNode;
    gsap.fromTo(target, { x: 12, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" });
  }, [displayTokens, isMobileOrTablet]);

  const variantClassName = variant === "active" ? styles.rowActive : styles.rowHistory;

  return (
    <div ref={wrapperRef} className={styles.rowWrapper}>
      {isOverflowing && <div className={styles.gradient} />}
      <div
        ref={rowRef}
        className={`${styles.row} ${variantClassName}`}
        style={{ "--row-transition-duration": `${isMobileOrTablet ? 0 : MOTION_DURATION}s` } as React.CSSProperties}
      >
        {tokensToDisplayTokens(displayTokens).map((token, index) => (
          <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
            {token.text.split("").map((char, charIndex) => (
              <span key={charIndex} className={styles.char}>{char}</span>
            ))}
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
  const isMobileOrTablet = useIsMobileOrTabletDevice();
  const rowWrapperRef = useRef<HTMLDivElement>(null);
  const { m } = useI18n();
  const resultRef = useRef<HTMLSpanElement>(null);
  const prevRowTopRef = useRef<number | null>(null);
  const prevResultRef = useRef<string | null>(null);
  const prevResultExitSignalRef = useRef(resultExitSignal);
  const prevResultPropRef = useRef(result);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const onResultExitCompleteRef = useRef(onResultExitComplete);
  const [displayResult, setDisplayResult] = useState(result);

  useLayoutEffect(() => {
    onResultExitCompleteRef.current = onResultExitComplete;
  }, [onResultExitComplete]);

  useLayoutEffect(() => {
    if (result === null) return;
    if (exitTweenRef.current) {
      exitTweenRef.current.kill();
      exitTweenRef.current = null;
      if (resultRef.current) gsap.set(resultRef.current, { clearProps: "x,opacity" });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- displayResult outlives the result prop so the exit animation can finish before it unmounts.
    setDisplayResult(result);
  }, [result]);

  useEffect(() => {
    return () => {
      exitTweenRef.current?.kill();
    };
  }, []);

  useLayoutEffect(() => {
    const node = rowWrapperRef.current;
    if (!node) return;

    const currentTop = node.offsetTop;
    if (!isMobileOrTablet && prevRowTopRef.current !== null && prevRowTopRef.current !== currentTop) {
      const delta = prevRowTopRef.current - currentTop;
      gsap.set(node, { y: delta });
      requestAnimationFrame(() => {
        gsap.to(node, { y: 0, duration: MOTION_DURATION, ease: "none" });
      });
    }
    prevRowTopRef.current = currentTop;
  }, [result, isMobileOrTablet]);

  useLayoutEffect(() => {
    const resyncRowTop = () => {
      const node = rowWrapperRef.current;
      if (!node) return;
      prevRowTopRef.current = node.offsetTop;
    };

    window.addEventListener("resize", resyncRowTop);
    return () => window.removeEventListener("resize", resyncRowTop);
  }, []);

  // The previous result leaves the display either when the parent explicitly signals it
  // (C / clear history keep `result` set until the exit finishes) or whenever `result`
  // is cleared directly (new digit, Ans, MR, reusing a history value). Reacting to the
  // cleared prop as well means no caller can leave a stale result mounted on screen.
  useLayoutEffect(() => {
    const isSignalTriggered = resultExitSignal !== prevResultExitSignalRef.current;
    const isResultCleared = prevResultPropRef.current !== null && result === null;
    prevResultExitSignalRef.current = resultExitSignal;
    prevResultPropRef.current = result;
    if (!isSignalTriggered && !isResultCleared) return;
    if (exitTweenRef.current) return;

    const finishExit = () => {
      exitTweenRef.current = null;
      setDisplayResult(null);
      onResultExitCompleteRef.current();
    };

    const node = resultRef.current;
    if (!node || isMobileOrTablet) {
      finishExit();
      return;
    }
    exitTweenRef.current = gsap.to(node, {
      x: 12,
      opacity: 0,
      duration: MOTION_DURATION,
      ease: "none",
      onComplete: finishExit,
    });
  }, [resultExitSignal, result, isMobileOrTablet]);

  useLayoutEffect(() => {
    const isNewResult = displayResult !== null && displayResult !== prevResultRef.current;
    prevResultRef.current = displayResult;
    if (!isNewResult || isMobileOrTablet) return;

    const node = resultRef.current;
    if (!node) return;
    gsap.fromTo(
      node,
      { x: 12, opacity: 0 },
      { x: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" }
    );
  }, [displayResult, isMobileOrTablet]);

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
      {displayResult !== null && (
        <span
          ref={resultRef}
          className={result === null ? `${styles.result} ${styles.resultExiting}` : styles.result}
          aria-live="polite"
          aria-atomic="true"
        >
          {displayResult === "Error" ? m.common.error : formatResultString(displayResult)}
        </span>
      )}
    </div>
  );
}
