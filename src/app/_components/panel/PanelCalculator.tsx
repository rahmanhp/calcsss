"use client";

import { useEffect, useRef, useState } from "react";
import { BackspaceStrokeIcon, BackspaceSolidIcon, CheckStrokeIcon, CheckSolidIcon, CopyStrokeIcon, CopySolidIcon } from "@liteds/icons-react";
import { useKeyboardShortcuts } from "@/app/_hooks/useCalculatorButtonPress";
import type { AngleMode } from "@/app/_utils/calculatorEngine";
import { formatResultString } from "@/app/_utils/calculatorDisplay";
import { getKeyName } from "@/app/_utils/keyName";
import { formatMemoryValue } from "@/app/_utils/calculatorMemory";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import { ButtonIcon, KeyCalculator } from "@/app/_components/button";
import { DisplayCalculator } from "@/app/_components/display";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelCalculator.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

function CopyResultButton({ result }: { result: string | null }) {
  const { m } = useI18n();
  const [copiedResult, setCopiedResult] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopiedResult(result);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopiedResult(null), 1500);
    } catch {
      // Clipboard blocked (permissions, insecure context): nothing to confirm.
    }
  };

  // "Copied" only applies to the exact result that was copied, so a cleared or newer
  // result never inherits it.
  const showCopied = copiedResult !== null && copiedResult === result;
  const tooltipLabel = result === null ? m.calculator.nothingToCopy : showCopied ? m.common.copiedTooltip : m.calculator.copyResult;

  return (
    <TooltipTrigger label={tooltipLabel}>
      <ButtonIcon
        icon={showCopied ? <StateIcon stroke={CheckStrokeIcon} solid={CheckSolidIcon} /> : <StateIcon stroke={CopyStrokeIcon} solid={CopySolidIcon} />}
        label={showCopied ? m.common.copied : m.calculator.copyResult}
        size="small"
        disabled={result === null}
        onClick={handleCopy}
      />
    </TooltipTrigger>
  );
}

interface PanelCalculatorProps {
  mode: "standard" | "scientific";
  tokens: CalcToken[];
  result: string | null;
  /** What "=" would return right now; shown dimmed, never committed. */
  preview: string | null;
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | "Backspace" | null;
  resultExitSignal: number;
  onResultExitComplete: () => void;
  angleMode: AngleMode;
  invMode: boolean;
  lastAnswer: number | null;
  memory: number;
  onInput: (value: string) => void;
}

const MEMORY_KEYS = [
  { value: "MC", label: "memoryClear", needsMemory: true },
  { value: "MR", label: "memoryRecall", needsMemory: true },
  { value: "M+", label: "memoryAdd", needsMemory: false },
  { value: "M−", label: "memorySubtract", needsMemory: false },
  { value: "MS", label: "memoryStore", needsMemory: false },
] as const;

export function PanelCalculator({
  mode,
  tokens,
  result,
  preview,
  reuseSignal,
  clearSignal,
  clearType,
  resultExitSignal,
  onResultExitComplete,
  angleMode,
  invMode,
  lastAnswer,
  memory,
  onInput,
}: PanelCalculatorProps) {
  const { m } = useI18n();
  const c = m.calculator;
  const isScientific = mode === "scientific";
  const hasInput = tokens.length > 0 || result !== null;

  // Keys without a visible key of their own.
  useKeyboardShortcuts({
    Delete: () => onInput("CE"),
    "(": () => onInput("("),
    ")": () => onInput(")"),
    "^": () => onInput("x^y"),
    x: () => onInput("×"),
  });

  const showPreview = result === null && preview !== null;

  return (
    <div className={styles.panelCalculator}>
      <div className={styles.screen}>
        <div className={styles.screenTop}>
          <div className={styles.statusChips}>
            {isScientific && (
              <span className={styles.statusChip} title={c.angleUnit}>
                {angleMode === "deg" ? "DEG" : "RAD"}
              </span>
            )}
            {isScientific && invMode && <span className={styles.statusChip} data-tone="brand">INV</span>}
            {memory !== 0 && (
              <span className={styles.statusChip} title={c.valueInMemory}>
                M {formatMemoryValue(memory)}
              </span>
            )}
          </div>
          <div className={styles.screenActions}>
            <CopyResultButton result={result} />
          </div>
        </div>
        <DisplayCalculator
          tokens={tokens}
          result={result}
          reuseSignal={reuseSignal}
          clearSignal={clearSignal}
          clearType={clearType}
          resultExitSignal={resultExitSignal}
          onResultExitComplete={onResultExitComplete}
        />
        <p className={styles.preview} data-visible={showPreview} aria-hidden={!showPreview}>
          <span className={styles.previewLabel}>{c.live}</span>
          <span>≈ {showPreview ? formatResultString(preview) : ""}</span>
        </p>
      </div>
      <div className={styles.utilityRow}>
        <button
          type="button"
          className={`${styles.memoryKey} ${styles.bracketKey} pressable`}
          data-hit-area
          aria-label={c.parentheses}
          title={c.parenthesesHint}
          onClick={() => onInput("()")}
        >
          ( )
        </button>
        <div className={styles.memoryRow} role="group" aria-label={c.memory}>
          {MEMORY_KEYS.map((key) => (
            <button
              key={key.value}
              type="button"
              className={`${styles.memoryKey} pressable`}
              data-hit-area
              aria-label={getKeyName(key.value, c[key.label])}
              disabled={key.needsMemory && memory === 0}
              onClick={() => onInput(key.value)}
            >
              {key.value}
            </button>
          ))}
        </div>
      </div>
      {isScientific && (
        <div className={`${styles.grid} ${styles.scientificGrid}`}>
          <KeyCalculator size="compact" variant="function" aria-label={invMode ? c.arcsine : c.sine} onClick={() => onInput("sin")}>{invMode ? "sin⁻¹" : "sin"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={invMode ? c.arccosine : c.cosine} onClick={() => onInput("cos")}>{invMode ? "cos⁻¹" : "cos"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={invMode ? c.arctangent : c.tangent} onClick={() => onInput("tan")}>{invMode ? "tan⁻¹" : "tan"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.pi} keyBinding="p" onClick={() => onInput("π")}>π</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={invMode ? c.ePower : c.naturalLog} onClick={() => onInput("ln")}>{invMode ? "eˣ" : "ln"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={invMode ? c.tenPower : c.log10} onClick={() => onInput("log")}>{invMode ? "10ˣ" : "log"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.squareRoot} onClick={() => onInput("√")}>√</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.square} onClick={() => onInput("x²")}>x²</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.power} onClick={() => onInput("x^y")}>xʸ</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.euler} keyBinding="e" onClick={() => onInput("e")}>e</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.factorial} keyBinding="!" onClick={() => onInput("n!")}>n!</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.exponent} onClick={() => onInput("EXP")}>EXP</KeyCalculator>
          <KeyCalculator size="compact" variant="function" active={invMode} aria-label={c.inverse} aria-pressed={invMode} onClick={() => onInput("INV")}>INV</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={angleMode === "deg" ? "Deg" : "Rad"} title={c.angleToggle} onClick={() => onInput(angleMode === "deg" ? "Deg" : "Rad")}>{angleMode === "deg" ? "DEG" : "RAD"}</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.reciprocal} onClick={() => onInput("1/x")}>1/x</KeyCalculator>
          <KeyCalculator size="compact" variant="function" aria-label={c.lastAnswer} disabled={lastAnswer === null} onClick={() => onInput("Ans")}>Ans</KeyCalculator>
        </div>
      )}
      <div className={styles.grid}>
        <KeyCalculator
          variant="function"
          aria-label={c.backspace}
          title={c.backspace}
          disabled={!hasInput}
          keyBinding="Backspace"
          onClick={() => onInput("Backspace")}
        >
          <StateIcon stroke={BackspaceStrokeIcon} solid={BackspaceSolidIcon} />
        </KeyCalculator>
        <KeyCalculator variant="function" aria-label="C" title={c.clear} keyBinding="Escape" onClick={() => onInput("C")}>C</KeyCalculator>
        <KeyCalculator variant="function" aria-label={c.percent} keyBinding="%" onClick={() => onInput("%")}>%</KeyCalculator>
        <KeyCalculator variant="operator" aria-label="÷" keyBinding="/" onClick={() => onInput("÷")}>÷</KeyCalculator>
        <KeyCalculator keyBinding="7" onClick={() => onInput("7")}>7</KeyCalculator>
        <KeyCalculator keyBinding="8" onClick={() => onInput("8")}>8</KeyCalculator>
        <KeyCalculator keyBinding="9" onClick={() => onInput("9")}>9</KeyCalculator>
        <KeyCalculator variant="operator" aria-label="×" keyBinding="*" onClick={() => onInput("×")}>×</KeyCalculator>
        <KeyCalculator keyBinding="4" onClick={() => onInput("4")}>4</KeyCalculator>
        <KeyCalculator keyBinding="5" onClick={() => onInput("5")}>5</KeyCalculator>
        <KeyCalculator keyBinding="6" onClick={() => onInput("6")}>6</KeyCalculator>
        <KeyCalculator variant="operator" aria-label="−" keyBinding="-" onClick={() => onInput("−")}>−</KeyCalculator>
        <KeyCalculator keyBinding="1" onClick={() => onInput("1")}>1</KeyCalculator>
        <KeyCalculator keyBinding="2" onClick={() => onInput("2")}>2</KeyCalculator>
        <KeyCalculator keyBinding="3" onClick={() => onInput("3")}>3</KeyCalculator>
        <KeyCalculator variant="operator" aria-label="+" keyBinding="+" onClick={() => onInput("+")}>+</KeyCalculator>
        <KeyCalculator variant="function" aria-label="±" title={c.changeSign} onClick={() => onInput("±")}>±</KeyCalculator>
        <KeyCalculator keyBinding="0" onClick={() => onInput("0")}>0</KeyCalculator>
        <KeyCalculator aria-label="." keyBinding={[".", ","]} onClick={() => onInput(".")}>.</KeyCalculator>
        <KeyCalculator variant="equals" aria-label="=" keyBinding={["Enter", "="]} onClick={() => onInput("=")}>=</KeyCalculator>
      </div>
    </div>
  );
}
