"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Flip } from "gsap/Flip";
import gsap from "gsap";
import { useIsMobileOrTabletDevice } from "@/app/_hooks/useIsMobileOrTabletDevice";
import { usePrefersReducedMotion } from "@/app/_hooks/usePrefersReducedMotion";
import { fitResultText, formatResultString, tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import {
  MOTION_DURATION,
  RESULT_EXIT_DURATION,
  RESULT_MOTION_DELAY,
  RESULT_MOTION_DURATION,
  RESULT_MOTION_EASE,
  RESULT_MOTION_OFFSET,
  RESULT_RETURN_DURATION,
} from "@/app/_utils/motion";
import styles from "./DisplayCalculator.module.css";
import { useI18n } from "@/app/_i18n";

gsap.registerPlugin(Flip);

/** The smallest the result shrinks to before it switches to fewer decimals or scientific notation. */
const MIN_RESULT_SIZE = 24;

const charWidthCache = new Map<string, number>();

/** Width of one character of a monospace font at 1px, measured once per font stack. */
function measureCharWidth(fontFamily: string): number {
  const cached = charWidthCache.get(fontFamily);
  if (cached) return cached;
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return 0.6;
  context.font = `400 100px ${fontFamily}`;
  const width = context.measureText("0").width / 100 || 0.6;
  if (document.fonts?.status === "loaded") charWidthCache.set(fontFamily, width);
  return width;
}

/**
 * Jumps any running token animation in the row to its end before the next one starts. Fast typing otherwise
 * captures a half-faded token as the starting point of the next animation and leaves it stuck half-visible.
 * Exit tweens are left alone: their onComplete swaps the tokens.
 */
function finishRowTweens(node: HTMLElement) {
  gsap
    .getTweensOf([node, ...Array.from(node.querySelectorAll("*"))])
    .filter((tween) => tween.data !== "exit")
    .forEach((tween) => tween.progress(1));
}

interface ResultFit {
  source: string;
  text: string;
  scale: number;
}

/** Where the expression row sits in the display, read from layout (transforms don't change it). */
interface RowSnapshot {
  top: number;
  height: number;
  fontSize: number;
  color: string;
  text: string;
}

function measureRow(wrapper: HTMLElement): RowSnapshot {
  const row = wrapper.lastElementChild as HTMLElement | null;
  const style = getComputedStyle(row ?? wrapper);
  return {
    top: wrapper.offsetTop,
    height: wrapper.offsetHeight,
    fontSize: parseFloat(style.fontSize),
    color: style.color,
    text: row?.textContent ?? "",
  };
}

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
    if (node) finishRowTweens(node);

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
          data: "exit",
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
          data: "exit",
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
      <div ref={rowRef} className={`${styles.row} ${variantClassName}`}>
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
  const prefersReducedMotion = usePrefersReducedMotion();
  const displayRef = useRef<HTMLDivElement>(null);
  const rowWrapperRef = useRef<HTMLDivElement>(null);
  const { m } = useI18n();
  const resultRef = useRef<HTMLSpanElement>(null);
  const rowSnapshotRef = useRef<RowSnapshot | null>(null);
  const shownResultRef = useRef<string | null>(null);
  const resultTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const returnTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const prevResultExitSignalRef = useRef(resultExitSignal);
  const prevResultPropRef = useRef(result);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const onResultExitCompleteRef = useRef(onResultExitComplete);
  const [displayResult, setDisplayResult] = useState(result);
  const [fit, setFit] = useState<ResultFit | null>(null);

  useLayoutEffect(() => {
    onResultExitCompleteRef.current = onResultExitComplete;
  }, [onResultExitComplete]);

  useLayoutEffect(() => {
    if (result === null) return;
    if (exitTweenRef.current) {
      exitTweenRef.current.kill();
      exitTweenRef.current = null;
      if (resultRef.current) gsap.set(resultRef.current, { clearProps: "transform,opacity" });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- displayResult outlives the result prop so the exit animation can finish before it unmounts.
    setDisplayResult(result);
  }, [result]);

  useEffect(() => {
    return () => {
      exitTweenRef.current?.kill();
      resultTimelineRef.current?.kill();
      returnTimelineRef.current?.kill();
    };
  }, []);

  /** Jumps the `=` timeline to its end (cleaning up its inline styles) so the next change starts from rest. */
  const finishResultTimeline = useCallback(() => {
    const timeline = resultTimelineRef.current;
    if (!timeline) return;
    timeline.progress(1);
    timeline.kill();
    resultTimelineRef.current = null;
  }, []);

  /** Same for the Backspace/CE return of the expression. */
  const finishReturnTimeline = useCallback(() => {
    const timeline = returnTimelineRef.current;
    if (!timeline) return;
    timeline.progress(1);
    timeline.kill();
    returnTimelineRef.current = null;
  }, []);

  // `=` as one FLIP timeline. React has already laid the display out in its final state (expression on the small
  // history line, result below it, display height unchanged); the timeline starts every moving part from where it
  // was and plays back to that layout using only transform, opacity and colour, so nothing can push the keys:
  //   1. the expression moves up and shrinks from its old size into the history line;
  //   2. the result rises in just after it.
  // Backspace/CE on a result plays it backwards: the same expression moves back down and grows into the active line
  // once the result has mostly sunk out (the exit effect below): `=` in reverse, the result leaves first. Typing anything else replaces the expression, so it just swaps.
  // Runs after every render: it compares with the row snapshot taken after the previous render.
  useLayoutEffect(() => {
    const wrapper = rowWrapperRef.current;
    if (!wrapper) return;
    // `result` is set but the result line isn't mounted yet: wait for the render that adds it.
    if (result !== null && displayResult === null) return;

    const shown = result !== null ? displayResult : null;
    const wasShown = shownResultRef.current !== null;
    const isNewResult = shown !== null && shown !== shownResultRef.current;
    shownResultRef.current = shown;
    if (shown === null) finishResultTimeline();

    const previous = rowSnapshotRef.current;
    const current = measureRow(wrapper);
    rowSnapshotRef.current = current;
    // Any new content or a new result ends a return that is still playing.
    if (isNewResult || (previous && previous.text !== current.text)) finishReturnTimeline();
    if (prefersReducedMotion) return;

    const row = wrapper.lastElementChild as HTMLElement | null;
    const isReturn =
      wasShown &&
      shown === null &&
      !!previous &&
      current.text !== "" &&
      previous.text === current.text &&
      previous.fontSize > 0 &&
      current.fontSize > previous.fontSize;
    if (isReturn) {
      finishReturnTimeline();
      const fromY = previous.top + previous.height / 2 - (current.top + current.height / 2);
      const timeline = gsap.timeline({
        defaults: { duration: RESULT_RETURN_DURATION, ease: RESULT_MOTION_EASE },
        onComplete: () => {
          gsap.set(wrapper, { clearProps: "transform,transformOrigin" });
          if (row) gsap.set(row, { clearProps: "color" });
          returnTimelineRef.current = null;
        },
      });
      timeline.fromTo(
        wrapper,
        { y: fromY, scale: previous.fontSize / current.fontSize, transformOrigin: "100% 50%" },
        { y: 0, scale: 1 },
        RESULT_MOTION_DELAY
      );
      if (row) timeline.fromTo(row, { color: previous.color }, { color: current.color }, RESULT_MOTION_DELAY);
      returnTimelineRef.current = timeline;
      return;
    }
    if (!isNewResult) return;

    finishResultTimeline();
    const resultNode = resultRef.current;
    const timeline = gsap.timeline({
      defaults: { duration: RESULT_MOTION_DURATION, ease: RESULT_MOTION_EASE },
      onComplete: () => {
        gsap.set(wrapper, { clearProps: "transform,transformOrigin" });
        if (row) gsap.set(row, { clearProps: "color" });
        if (resultNode) gsap.set(resultNode, { clearProps: "transform,opacity" });
        resultTimelineRef.current = null;
      },
    });

    const isRowShrinking = !!previous && previous.fontSize > 0 && previous.fontSize !== current.fontSize;
    if (isRowShrinking) {
      const fromY = previous.top + previous.height / 2 - (current.top + current.height / 2);
      timeline.fromTo(
        wrapper,
        { y: fromY, scale: previous.fontSize / current.fontSize, transformOrigin: "100% 50%" },
        { y: 0, scale: 1 },
        0
      );
      if (row) timeline.fromTo(row, { color: previous.color }, { color: current.color }, 0);
    }
    if (resultNode) {
      timeline.fromTo(
        resultNode,
        { y: RESULT_MOTION_OFFSET, opacity: 0 },
        { y: 0, opacity: 1 },
        isRowShrinking ? RESULT_MOTION_DELAY : 0
      );
    }
    resultTimelineRef.current = timeline;
  });

  // A resize, rotation or fullscreen change moves the row without a render: keep the snapshot current for the next `=`.
  useEffect(() => {
    const display = displayRef.current;
    if (!display) return;
    const observer = new ResizeObserver(() => {
      const wrapper = rowWrapperRef.current;
      if (wrapper && !resultTimelineRef.current && !returnTimelineRef.current) rowSnapshotRef.current = measureRow(wrapper);
    });
    observer.observe(display);
    return () => observer.disconnect();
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
    finishResultTimeline();

    const finishExit = () => {
      exitTweenRef.current = null;
      setDisplayResult(null);
      onResultExitCompleteRef.current();
    };

    // Every way out of a result (Backspace, C, a new number, an operator) uses the same exit, on touch too: the
    // result sinks back the way it came in.
    const node = resultRef.current;
    if (!node || prefersReducedMotion) {
      finishExit();
      return;
    }
    exitTweenRef.current = gsap.to(node, {
      y: RESULT_MOTION_OFFSET,
      opacity: 0,
      duration: RESULT_EXIT_DURATION,
      // Fades fast at the start, so it is nearly gone before the expression comes back down into its place.
      ease: RESULT_MOTION_EASE,
      onComplete: finishExit,
    });
  }, [resultExitSignal, result, prefersReducedMotion, finishResultTimeline]);

  // Sizes the result to the display it is in (screen width, fullscreen, rotation) before it is painted, so the
  // entering animation already runs at the final size and the display keeps one line height.
  const updateFit = useCallback(() => {
    const node = resultRef.current;
    const display = displayRef.current;
    if (!node || !display || displayResult === null) return;
    const style = getComputedStyle(node);
    const baseSize = parseFloat(style.getPropertyValue("--result-size")) || 56;
    // Keeps clear of the 16px fade on the display's left edge, which is there for an overflowing expression.
    const available = display.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 16;
    if (available <= 0) return;
    const charWidth = measureCharWidth(style.fontFamily);
    const text =
      displayResult === "Error"
        ? m.common.error
        : fitResultText(displayResult, Math.max(4, Math.floor(available / (charWidth * MIN_RESULT_SIZE))));
    const scale = Math.min(1, available / (text.length * charWidth * baseSize));
    setFit((previous) =>
      previous && previous.source === displayResult && previous.text === text && Math.abs(previous.scale - scale) < 0.001
        ? previous
        : { source: displayResult, text, scale }
    );
  }, [displayResult, m.common.error]);

  useLayoutEffect(() => {
    updateFit();
  }, [updateFit]);

  useEffect(() => {
    const display = displayRef.current;
    if (!display) return;
    const observer = new ResizeObserver(() => updateFit());
    observer.observe(display);
    document.fonts?.ready.then(() => updateFit());
    return () => observer.disconnect();
  }, [updateFit]);

  const fullResultText =
    displayResult === null ? "" : displayResult === "Error" ? m.common.error : formatResultString(displayResult);
  const resultText = fit?.source === displayResult ? fit.text : fullResultText;

  return (
    <div ref={displayRef} className={styles.display}>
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
          style={{ "--result-scale": fit?.source === displayResult ? fit.scale : 1 } as React.CSSProperties}
          aria-live="polite"
          aria-atomic="true"
        >
          {resultText === fullResultText ? (
            fullResultText
          ) : (
            <>
              <span aria-hidden="true">{resultText}</span>
              {/* Screen readers get the full value when the display shows it shortened. */}
              <span className="visually-hidden">{fullResultText}</span>
            </>
          )}
        </span>
      )}
    </div>
  );
}
