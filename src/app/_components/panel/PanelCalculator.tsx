"use client";

import { Calculator, ClockCounterClockwise, Flask, MathOperations } from "@phosphor-icons/react";
import { ButtonIcon, ButtonCalculatorScientific, ButtonCalculatorStandard } from "@/app/_components/button";
import { Dropdown, DropdownCategory, DropdownGroup, DropdownItem, DropdownItemGroup } from "@/app/_components/dropdown";
import styles from "./PanelCalculator.module.css";

export type CalculatorMode = "standard" | "scientific";

const MODE_LABEL: Record<CalculatorMode, string> = {
  standard: "Standard",
  scientific: "Scientific",
};

interface PanelCalculatorProps {
  mode: CalculatorMode;
  isHistoryOpen: boolean;
  onModeChange: (mode: CalculatorMode) => void;
  onToggleHistory: () => void;
}

export function PanelCalculator({ mode, isHistoryOpen, onModeChange, onToggleHistory }: PanelCalculatorProps) {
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
        <ButtonIcon
          icon={<ClockCounterClockwise weight="regular" />}
          label={isHistoryOpen ? "Hide history" : "Show history"}
          size="small"
          inverse
          aria-pressed={isHistoryOpen}
          onClick={onToggleHistory}
        />
      </div>
            <div className={styles.display} />
      {mode === "standard" ? (
        <div className={styles.gridStandard}>
          <ButtonCalculatorStandard variant="neutral-primary">C</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">CE</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">%</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary">÷</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">7</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">8</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">9</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary">×</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">4</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">5</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">6</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary">−</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">1</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">2</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">3</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-secondary">+</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">±</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">0</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="neutral-primary">.</ButtonCalculatorStandard>
          <ButtonCalculatorStandard variant="brand">=</ButtonCalculatorStandard>
        </div>
      ) : (
        <div className={styles.gridScientific}>
          <ButtonCalculatorScientific variant="neutral-secondary">Rad</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">sin</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">cos</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">tan</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">x²</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">x^y</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">√</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">log</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">π</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">e</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">ln</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">1/x</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">(</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">)</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">n!</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">EXP</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">C</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">CE</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">%</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">÷</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">7</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">8</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">9</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">×</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">4</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">5</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">6</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">−</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">1</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">2</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">3</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-secondary">+</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">±</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">0</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="neutral-primary">.</ButtonCalculatorScientific>
          <ButtonCalculatorScientific variant="brand">=</ButtonCalculatorScientific>
        </div>
      )}
    </div>
  );
}
