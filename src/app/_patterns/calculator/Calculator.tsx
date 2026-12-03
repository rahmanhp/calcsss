"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ClockCounterClockwiseIcon,
  ClockCounterClockwiseSolidIcon,
  FullscreenEnterIcon,
  FullscreenEnterSolidIcon,
  FullscreenExitIcon,
  FullscreenExitSolidIcon,
} from "lite-icons-react";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import { evaluateExpression, type AngleMode } from "@/app/_utils/calculatorEngine";
import {
  clearHistory,
  loadHistory,
  saveHistoryEntry,
  toggleHistoryPin,
  trimHistory,
  type HistoryEntry,
} from "@/app/_utils/calculatorHistory";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import { clearMemory, loadMemory, saveMemory } from "@/app/_utils/calculatorMemory";
import { stringToTokens, tokensToExpressionString, type CalcToken } from "@/app/_utils/calculatorToken";
import { getModeDefinition, isExpressionMode, MODES, type CalculatorMode } from "@/app/_utils/modes";
import { ButtonIcon } from "@/app/_components/button";
import { ModeRail } from "@/app/_components/mode-rail";
import {
  HistoryPeek,
  PanelCalculator,
  PanelCurrencyConverter,
  PanelDate,
  PanelHistory,
  PanelUnitConverter,
} from "@/app/_components/panel";
import { BottomSheet } from "@/app/_components/sheet";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./Calculator.module.css";
import { StateIcon } from "@/app/_components/icon";

/**
 * Keys from earlier versions that nothing reads any more: v0's history-open flag, v1's
 * remembered mode (2.0.0 takes the mode from the URL), the removed theme switch and the
 * removed update notice.
 */
const LEGACY_STORAGE_KEYS = ["calcsss-history-open", "calcsss-calculator-mode", "calcsss-theme", "calcsss-last-seen-version"];
const CONTINUATION_INPUTS = ["+", "−", "×", "÷", "x^y"];
const INVERSE_FUNCTION_MAP: Record<string, string> = {
  sin: "asin",
  cos: "acos",
  tan: "atan",
  ln: "exp",
  log: "pow10",
};
const PANEL_ID = "calculator-panel";
/**
 * Fullscreen scale limits. Desktop/laptop shrinks a tall mode (Scientific) to fit the screen;
 * tablet/mobile never shrinks and scrolls instead, so keys stay big enough to tap.
 */
const MAX_FULLSCREEN_SCALE = 1.6;
const MIN_FULLSCREEN_SCALE_WIDE = 0.6;

/** What "=" would return for the current expression, or null while it is incomplete. */
function getLivePreview(tokens: CalcToken[], angleMode: AngleMode): string | null {
  const hasOperation = tokens.some((token) => token.type !== "number" && token.type !== "constant");
  if (!hasOperation) return null;
  try {
    const value = evaluateExpression(applyCalculatorInput(tokens, "=").tokens, angleMode);
    return Number.isFinite(value) ? String(value) : null;
  } catch {
    return null;
  }
}

function isNumericValue(value: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(value);
}

interface CalculatorProps {
  mode?: CalculatorMode;
  onModeChange?: (mode: CalculatorMode) => void;
  onReady?: () => void;
  isPageRevealed?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

/** In fullscreen, how much the calculator (natural size) can grow or shrink to fit the screen. */
function useFullscreenScale(isFullscreen: boolean, isNarrowViewport: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!isFullscreen || !node) {
      setScale(1);
      return;
    }
    // offsetWidth/offsetHeight ignore the transform, so they stay the natural size.
    const update = () => {
      const fit = Math.min(window.innerWidth / node.offsetWidth, window.innerHeight / node.offsetHeight);
      const minScale = isNarrowViewport ? 1 : MIN_FULLSCREEN_SCALE_WIDE;
      setScale(Math.min(Math.max(fit, minScale), MAX_FULLSCREEN_SCALE));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [isFullscreen, isNarrowViewport]);

  return { ref, scale };
}

export default function Calculator({
  mode: modeProp = "standard",
  onModeChange,
  onReady,
  isPageRevealed = false,
  isFullscreen = false,
  onToggleFullscreen,
}: CalculatorProps) {
  const [mode, setMode] = useState<CalculatorMode>(modeProp);
  const [previousModeProp, setPreviousModeProp] = useState(modeProp);
  const [isHistorySheetOpen, setIsHistorySheetOpen] = useState(false);
  const [tokens, setTokens] = useState<CalcToken[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [invMode, setInvMode] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<number | null>(null);
  // This component only renders on the client (dynamic import with ssr: false), so the
  // stored values can be read once at initialization instead of in a mount effect.
  const [memory, setMemory] = useState<number>(() => (typeof window === "undefined" ? 0 : loadMemory()));
  const [history, setHistory] = useState<HistoryEntry[]>(() => (typeof window === "undefined" ? [] : loadHistory()));
  const [wasNarrowViewport, setWasNarrowViewport] = useState<boolean | null>(null);
  const [reuseSignal, setReuseSignal] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [clearType, setClearType] = useState<"C" | "CE" | "Backspace" | null>(null);
  const [resultExitSignal, setResultExitSignal] = useState(0);
  // Reusing a history value in Convert / Currency seeds the active field.
  const [converterSeed, setConverterSeed] = useState<{ key: number; value: string | null }>({ key: 0, value: null });

  // The route owns the mode; follow it when it changes (back/forward, links).
  if (previousModeProp !== modeProp) {
    setPreviousModeProp(modeProp);
    setMode(modeProp);
  }

  const triggerClear = (type: "C" | "CE" | "Backspace") => {
    setClearType(type);
    setClearSignal((tick) => tick + 1);
  };
  const handleResultExitComplete = () => setResult(null);
  const isNarrowViewport = useIsNarrowViewport();
  const { ref: calculatorRef, scale: fullscreenScale } = useFullscreenScale(isFullscreen, isNarrowViewport);

  // Close the history sheet when the viewport grows past the sheet breakpoint, so it
  // doesn't pop open again on the next resize back.
  if (wasNarrowViewport !== isNarrowViewport) {
    setWasNarrowViewport(isNarrowViewport);
    if (!isNarrowViewport) setIsHistorySheetOpen(false);
  }

  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  }, []);

  const handleModeChange = useCallback(
    (nextMode: CalculatorMode) => {
      setMode(nextMode);
      onModeChange?.(nextMode);
    },
    [onModeChange]
  );

  // Alt+1 … Alt+5 jump to a mode. event.code keeps it working on layouts where Alt
  // changes the typed character (macOS Option).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey) return;
      const digit = /^Digit(\d)$/.exec(event.code)?.[1] ?? (/^\d$/.test(event.key) ? event.key : null);
      const target = MODES.find((definition) => definition.shortcut === digit);
      if (!target || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      handleModeChange(target.id);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleModeChange]);

  const handleOpenHistory = () => setIsHistorySheetOpen(true);
  const handleCloseHistorySheet = () => setIsHistorySheetOpen(false);
  const handleClearHistory = () => {
    setHistory(clearHistory());
    if (result !== null) {
      if (tokens.length > 0) triggerClear("C");
      setTokens([]);
      setResultExitSignal((tick) => tick + 1);
      return;
    }
    if (tokens.length > 0) triggerClear("C");
    setTokens([]);
  };
  const handleOverflowSettled = useCallback(() => setHistory((current) => trimHistory(current)), []);
  const handleTogglePin = (id: string) => setHistory(toggleHistoryPin(id));

  const handleUseHistoryValue = (value: string) => {
    if ((mode === "convert" || mode === "currency") && isNumericValue(value)) {
      setConverterSeed((seed) => ({ key: seed.key + 1, value: value.replace(/^-/, mode === "currency" ? "" : "-") }));
      return;
    }
    if (!isExpressionMode(mode)) handleModeChange("standard");
    setResult(null);
    setTokens(stringToTokens(value));
    setReuseSignal((tick) => tick + 1);
  };

  const getCurrentValue = (): number | null => {
    if (result !== null) {
      const parsed = Number(result);
      return Number.isFinite(parsed) ? parsed : null;
    }
    if (tokens.length === 0) return 0;
    try {
      return evaluateExpression(tokens, angleMode);
    } catch {
      return null;
    }
  };

  const handleInput = (value: string) => {
    if (value === "Rad" || value === "Deg") {
      setAngleMode((prev) => (prev === "deg" ? "rad" : "deg"));
      return;
    }

    if (value === "INV") {
      setInvMode((prev) => !prev);
      return;
    }

    if (value === "MC" || value === "MR" || value === "MS" || value === "M+" || value === "M−") {
      if (value === "MC") {
        setMemory(clearMemory());
        return;
      }
      if (value === "MS" || value === "M+" || value === "M−") {
        const currentValue = getCurrentValue();
        if (currentValue === null) return;
        if (value === "MS") {
          setMemory(saveMemory(currentValue));
          return;
        }
        setMemory(saveMemory(value === "M+" ? memory + currentValue : memory - currentValue));
        return;
      }
      if (memory === 0) return;
      const memoryValue = memory < 0 ? `(-${Math.abs(memory)})` : String(memory);
      const memoryToken: CalcToken = { type: "number", value: memoryValue };
      setResult(null);
      setTokens(result !== null ? [memoryToken] : [...tokens, memoryToken]);
      return;
    }

    if (value === "Ans") {
      if (lastAnswer === null) return;
      const ansValue = lastAnswer < 0 ? `(-${Math.abs(lastAnswer)})` : String(lastAnswer);
      const ansToken: CalcToken = { type: "number", value: ansValue };
      setResult(null);
      setTokens(result !== null ? [ansToken] : [...tokens, ansToken]);
      return;
    }

    const resolvedValue = invMode && INVERSE_FUNCTION_MAP[value] ? INVERSE_FUNCTION_MAP[value] : value;

    if (result !== null) {
      if (value === "C") {
        if (tokens.length > 0) triggerClear("C");
        setTokens([]);
        setResultExitSignal((tick) => tick + 1);
        return;
      }
      if (value === "CE" || value === "Backspace") {
        setResultExitSignal((tick) => tick + 1);
        setResult(null);
        return;
      }
      const continuesFromResult = CONTINUATION_INPUTS.includes(resolvedValue);
      const startingTokens = continuesFromResult ? stringToTokens(result) : [];
      setResultExitSignal((tick) => tick + 1);
      setResult(null);
      setTokens(applyCalculatorInput(startingTokens, resolvedValue).tokens);
      return;
    }

    const { tokens: nextTokens, action } = applyCalculatorInput(tokens, resolvedValue);

    if ((value === "C" || value === "CE" || value === "Backspace") && tokens.length > 0) {
      triggerClear(value);
    }

    if (action === "evaluate") {
      if (tokens.length === 0) return;
      const expressionString = tokensToExpressionString(nextTokens);
      try {
        const evaluated = String(evaluateExpression(nextTokens, angleMode));
        setTokens(nextTokens);
        setResult(evaluated);
        setLastAnswer(Number(evaluated));
        setHistory(saveHistoryEntry({ expression: expressionString, result: evaluated }));
      } catch {
        setResult("Error");
      }
      return;
    }

    setTokens(nextTokens);
  };

  const historyPanelProps = {
    entries: history,
    canAnimate: isPageRevealed,
    onClearHistory: handleClearHistory,
    onTogglePin: handleTogglePin,
    onOverflowSettled: handleOverflowSettled,
  };

  const definition = getModeDefinition(mode);
  const preview = result === null ? getLivePreview(tokens, angleMode) : null;

  let modeContent;
  if (mode === "standard" || mode === "scientific") {
    modeContent = (
      <PanelCalculator
        mode={mode}
        tokens={tokens}
        result={result}
        preview={preview}
        reuseSignal={reuseSignal}
        clearSignal={clearSignal}
        clearType={clearType}
        resultExitSignal={resultExitSignal}
        onResultExitComplete={handleResultExitComplete}
        angleMode={angleMode}
        invMode={invMode}
        lastAnswer={lastAnswer}
        memory={memory}
        onInput={handleInput}
      />
    );
  } else if (mode === "convert") {
    modeContent = <PanelUnitConverter key={converterSeed.key} initialValue={converterSeed.value} />;
  } else if (mode === "currency") {
    modeContent = <PanelCurrencyConverter key={converterSeed.key} initialValue={converterSeed.value} />;
  } else {
    modeContent = <PanelDate />;
  }

  return (
    <div
      ref={calculatorRef}
      className={styles.calculator}
      data-fullscreen={isFullscreen}
      style={isFullscreen ? ({ "--fullscreen-scale": fullscreenScale } as CSSProperties) : undefined}
    >
      <div className={styles.railColumn}>
        <ModeRail
          mode={mode}
          orientation={isNarrowViewport ? "horizontal" : "vertical"}
          panelId={PANEL_ID}
          onModeChange={handleModeChange}
        />
      </div>
      <div className={styles.calculatorColumn}>
        <section
          id={PANEL_ID}
          className={styles.panel}
          role="tabpanel"
          aria-labelledby={`mode-tab-${mode}`}
          data-mode={mode}
        >
          <header className={styles.panelHeader}>
            <div className={styles.modeHeader}>
              <h2 className={styles.modeTitle}>{definition.label}</h2>
              <kbd className={styles.modeShortcut} aria-label={`Shortcut Alt ${definition.shortcut}`}>
                Alt {definition.shortcut}
              </kbd>
            </div>
            <div className={styles.headerActions}>
              {isNarrowViewport && (
                <TooltipTrigger label="Open history">
                  <ButtonIcon
                    icon={<StateIcon stroke={ClockCounterClockwiseIcon} solid={ClockCounterClockwiseSolidIcon} />}
                    label="Open history"
                    size="small"
                    aria-haspopup="dialog"
                    onClick={handleOpenHistory}
                  />
                </TooltipTrigger>
              )}
              {onToggleFullscreen && (
                <TooltipTrigger label={isFullscreen ? "Exit fullscreen · F" : "Fullscreen · F"}>
                  <ButtonIcon
                    icon={
                      isFullscreen ? (
                        <StateIcon stroke={FullscreenExitIcon} solid={FullscreenExitSolidIcon} />
                      ) : (
                        <StateIcon stroke={FullscreenEnterIcon} solid={FullscreenEnterSolidIcon} />
                      )
                    }
                    label="Fullscreen"
                    size="small"
                    aria-pressed={isFullscreen}
                    aria-keyshortcuts="F"
                    onClick={onToggleFullscreen}
                  />
                </TooltipTrigger>
              )}
            </div>
          </header>
          {modeContent}
        </section>
        {isNarrowViewport && <HistoryPeek entries={history} onOpen={handleOpenHistory} />}
      </div>
      {!isNarrowViewport && (
        <div className={styles.historyColumn}>
          <PanelHistory {...historyPanelProps} hasCloseButton={false} onUseValue={handleUseHistoryValue} />
        </div>
      )}
      {isNarrowViewport && isHistorySheetOpen && (
        <BottomSheet title="History" onClose={handleCloseHistorySheet}>
          {(requestClose) => (
            <PanelHistory
              {...historyPanelProps}
              hasCloseButton
              onClose={requestClose}
              onUseValue={(value) => {
                handleUseHistoryValue(value);
                requestClose();
              }}
            />
          )}
        </BottomSheet>
      )}
    </div>
  );
}
