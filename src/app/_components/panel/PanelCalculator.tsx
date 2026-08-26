"use client";

import { useEffect, useRef, useState } from "react";
import { Backspace, Calculator, Check, ClockCounterClockwise, Copy, Flask } from "@phosphor-icons/react";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import type { AngleMode } from "@/app/_utils/calculatorEngine";
import type { CalcToken } from "@/app/_utils/calculatorToken";
import { ButtonIcon, ButtonCalculatorScientific, ButtonCalculatorStandard } from "@/app/_components/button";
import { DisplayCalculator } from "@/app/_components/display";
import { Dropdown, DropdownCategory, DropdownGroup, DropdownItem, DropdownItemGroup } from "@/app/_components/dropdown";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelCalculator.module.css";

export type CalculatorMode = "standard" | "scientific";

const MODE_LABEL: Record<CalculatorMode, string> = {
  standard: "Standard",
  scientific: "Scientific",
};

function CopyResultButton({ result }: { result: string | null }) {
  const [isCopied, setIsCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (result === null) setIsCopied(false);
  }, [result]);

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setIsCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setIsCopied(false), 1500);
    } catch {

    }
  };

  const tooltipLabel = result === null ? "Nothing yet to copy" : isCopied ? "Copied!" : "Copy result";

  return (
    <TooltipTrigger label={tooltipLabel}>
      <ButtonIcon
        icon={isCopied ? <Check weight="bold" /> : <Copy weight="regular" />}
        label={isCopied ? "Copied" : "Copy result"}
        size="small"
        inverse
        disabled={result === null}
        onClick={handleCopy}
      />
    </TooltipTrigger>
  );
}

interface PanelCalculatorProps {
  mode: CalculatorMode;
  isHistoryOpen: boolean;
  tokens: CalcToken[];
  result: string | null;
  reuseSignal: number;
  clearSignal: number;
  clearType: "C" | "CE" | "Backspace" | null;
  resultExitSignal: number;
  onResultExitComplete: () => void;
  angleMode: AngleMode;
  invMode: boolean;
  lastAnswer: number | null;
  memory: number;
  onModeChange: (mode: CalculatorMode) => void;
  onToggleHistory: () => void;
  onInput: (value: string) => void;
}

export function PanelCalculator({
  mode,
  isHistoryOpen,
  tokens,
  result,
  reuseSignal,
  clearSignal,
  clearType,
  resultExitSignal,
  onResultExitComplete,
  angleMode,
  invMode,
  lastAnswer,
  memory,
  onModeChange,
  onToggleHistory,
  onInput,
}: PanelCalculatorProps) {
  const isNarrowViewport = useIsNarrowViewport();
  const historyTooltipLabel = !isHistoryOpen ? "Open history" : isNarrowViewport ? "Go to history" : "Close history";

  return (
    <div className={styles.panelCalculator}>
      <div className={styles.header}>
        <Dropdown label={MODE_LABEL[mode]} inverse>
          <DropdownGroup>
            <DropdownCategory inverse>Calculator</DropdownCategory>
            <DropdownItemGroup>
              <DropdownItem
                icon={<Calculator size={16} weight="regular" />}
                selected={mode === "standard"}
                inverse
                onClick={() => onModeChange("standard")}
              >
                Standard
              </DropdownItem>
              <DropdownItem
                icon={<Flask size={16} weight="regular" />}
                selected={mode === "scientific"}
                inverse
                onClick={() => onModeChange("scientific")}
              >
                Scientific
              </DropdownItem>
            </DropdownItemGroup>
          </DropdownGroup>
        </Dropdown>
        <div className={styles.headerActions}>
          <CopyResultButton result={result} />
          <TooltipTrigger label={historyTooltipLabel}>
            <ButtonIcon
              icon={<ClockCounterClockwise weight="regular" />}
              label={isHistoryOpen ? "Hide history" : "Show history"}
              size="small"
              inverse
              aria-pressed={isHistoryOpen}
              onClick={onToggleHistory}
            />
          </TooltipTrigger>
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
      {mode === "standard" ? (
        <div className={styles.gridStandard}>
          <ButtonCalculatorStandard variant="neutral-secondary" value="C" keyBinding="Escape" onClick={() => onInput("C")}>C</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="CE" keyBinding="Delete" onClick={() => onInput("CE")}>CE</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="%" keyBinding="%" onClick={() => onInput("%")}>%</ButtonCalculatorStandard>
          <ButtonCalculatorStandard type="icon" variant="neutral-secondary" value="Backspace" aria-label="Backspace" keyBinding="Backspace" onClick={() => onInput("Backspace")}><Backspace weight="regular" /></ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="x²" aria-label="x squared" onClick={() => onInput("x²")}>x²</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="x^y" aria-label="x to the power of y" onClick={() => onInput("x^y")}>x^y</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="√" aria-label="Square root" onClick={() => onInput("√")}>√</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="÷" keyBinding="/" onClick={() => onInput("÷")}>÷</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="7" keyBinding="7" onClick={() => onInput("7")}>7</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="8" keyBinding="8" onClick={() => onInput("8")}>8</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="9" keyBinding="9" onClick={() => onInput("9")}>9</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="×" keyBinding="*" onClick={() => onInput("×")}>×</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="4" keyBinding="4" onClick={() => onInput("4")}>4</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="5" keyBinding="5" onClick={() => onInput("5")}>5</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="6" keyBinding="6" onClick={() => onInput("6")}>6</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="−" keyBinding="-" onClick={() => onInput("−")}>−</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="1" keyBinding="1" onClick={() => onInput("1")}>1</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="2" keyBinding="2" onClick={() => onInput("2")}>2</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="3" keyBinding="3" onClick={() => onInput("3")}>3</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="+" keyBinding="+" onClick={() => onInput("+")}>+</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="±" onClick={() => onInput("±")}>±</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary" value="0" keyBinding="0" onClick={() => onInput("0")}>0</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary" value="." keyBinding="." onClick={() => onInput(".")}>.</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="brand" value="=" keyBinding={["Enter", "="]} onClick={() => onInput("=")}>=</ButtonCalculatorStandard>
        </div>
      ) : (
        <div className={styles.gridScientific}>
          <ButtonCalculatorScientific variant="neutral-secondary" value="MC" aria-label="Memory clear" disabled={memory === 0} onClick={() => onInput("MC")}>MC</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="MR" aria-label="Memory recall" disabled={memory === 0} onClick={() => onInput("MR")}>MR</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="MS" aria-label="Memory store" onClick={() => onInput("MS")}>MS</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="M+" aria-label="Memory add" onClick={() => onInput("M+")}>M+</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="M−" aria-label="Memory subtract" onClick={() => onInput("M−")}>M−</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="C" keyBinding="Escape" onClick={() => onInput("C")}>C</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="CE" keyBinding="Delete" onClick={() => onInput("CE")}>CE</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="(" keyBinding="(" onClick={() => onInput("(")}>(</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value=")" keyBinding=")" onClick={() => onInput(")")}>)</ButtonCalculatorScientific>
          <ButtonCalculatorScientific type="icon" variant="neutral-secondary" value="Backspace" aria-label="Backspace" keyBinding="Backspace" onClick={() => onInput("Backspace")}><Backspace weight="regular" /></ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value={angleMode === "deg" ? "Deg" : "Rad"} onClick={() => onInput(angleMode === "deg" ? "Deg" : "Rad")}>{angleMode === "deg" ? "Deg" : "Rad"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="sin" aria-label={invMode ? "Arcsine" : "Sine"} onClick={() => onInput("sin")}>{invMode ? "sin⁻¹" : "sin"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="cos" aria-label={invMode ? "Arccosine" : "Cosine"} onClick={() => onInput("cos")}>{invMode ? "cos⁻¹" : "cos"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="tan" aria-label={invMode ? "Arctangent" : "Tangent"} onClick={() => onInput("tan")}>{invMode ? "tan⁻¹" : "tan"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant={invMode ? "brand" : "neutral-secondary"} value="INV" aria-label="Inverse function" aria-pressed={invMode} onClick={() => onInput("INV")}>INV</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="1/x" aria-label="Reciprocal" onClick={() => onInput("1/x")}>1/x</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="ln" aria-label={invMode ? "e to the power of x" : "Natural logarithm"} onClick={() => onInput("ln")}>{invMode ? "eˣ" : "ln"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="log" aria-label={invMode ? "10 to the power of x" : "Logarithm base 10"} onClick={() => onInput("log")}>{invMode ? "10ˣ" : "log"}</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="x^y" aria-label="x to the power of y" onClick={() => onInput("x^y")}>x^y</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="n!" aria-label="Factorial" onClick={() => onInput("n!")}>n!</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="√" aria-label="Square root" onClick={() => onInput("√")}>√</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="x²" aria-label="x squared" onClick={() => onInput("x²")}>x²</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="x³" aria-label="x cubed" onClick={() => onInput("x³")}>x³</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="%" keyBinding="%" onClick={() => onInput("%")}>%</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="÷" keyBinding="/" onClick={() => onInput("÷")}>÷</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="Ans" aria-label="Last answer" disabled={lastAnswer === null} onClick={() => onInput("Ans")}>Ans</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="7" keyBinding="7" onClick={() => onInput("7")}>7</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="8" keyBinding="8" onClick={() => onInput("8")}>8</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="9" keyBinding="9" onClick={() => onInput("9")}>9</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="×" keyBinding="*" onClick={() => onInput("×")}>×</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="e" onClick={() => onInput("e")}>e</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="4" keyBinding="4" onClick={() => onInput("4")}>4</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="5" keyBinding="5" onClick={() => onInput("5")}>5</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="6" keyBinding="6" onClick={() => onInput("6")}>6</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="−" keyBinding="-" onClick={() => onInput("−")}>−</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="π" onClick={() => onInput("π")}>π</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="1" keyBinding="1" onClick={() => onInput("1")}>1</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="2" keyBinding="2" onClick={() => onInput("2")}>2</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="3" keyBinding="3" onClick={() => onInput("3")}>3</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="+" keyBinding="+" onClick={() => onInput("+")}>+</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="EXP" aria-label="Exponent" onClick={() => onInput("EXP")}>EXP</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="±" onClick={() => onInput("±")}>±</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary" value="0" keyBinding="0" onClick={() => onInput("0")}>0</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary" value="." keyBinding="." onClick={() => onInput(".")}>.</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="brand" value="=" keyBinding={["Enter", "="]} onClick={() => onInput("=")}>=</ButtonCalculatorScientific>
        </div>
      )}
    </div>
  );
}
