"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { CalculatorStrokeIcon, CalculatorSolidIcon, CalendarStrokeIcon, CalendarSolidIcon, FlaskStrokeIcon, FlaskSolidIcon, MoneyStrokeIcon, MoneySolidIcon, RulerStrokeIcon, RulerSolidIcon } from "@liteds/icons-react";
import { MODES, type CalculatorMode } from "@/app/_utils/modes";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./ModeRail.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

const MODE_ICONS: Record<CalculatorMode, ReactNode> = {
  standard: <StateIcon stroke={CalculatorStrokeIcon} solid={CalculatorSolidIcon} />,
  scientific: <StateIcon stroke={FlaskStrokeIcon} solid={FlaskSolidIcon} />,
  convert: <StateIcon stroke={RulerStrokeIcon} solid={RulerSolidIcon} />,
  currency: <StateIcon stroke={MoneyStrokeIcon} solid={MoneySolidIcon} />,
  date: <StateIcon stroke={CalendarStrokeIcon} solid={CalendarSolidIcon} />,
};

interface ModeRailProps {
  mode: CalculatorMode;
  orientation: "vertical" | "horizontal";
  panelId: string;
  onModeChange: (mode: CalculatorMode) => void;
}

export function ModeRail({ mode, orientation, panelId, onModeChange }: ModeRailProps) {
  const { m } = useI18n();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const previousKeys = orientation === "vertical" ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowUp"];
    const nextKeys = orientation === "vertical" ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowDown"];
    const currentIndex = MODES.findIndex((definition) => definition.id === mode);
    let nextIndex: number | null = null;
    if (previousKeys.includes(event.key)) nextIndex = (currentIndex - 1 + MODES.length) % MODES.length;
    if (nextKeys.includes(event.key)) nextIndex = (currentIndex + 1) % MODES.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = MODES.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    tabRefs.current[nextIndex]?.focus();
    onModeChange(MODES[nextIndex].id);
  };

  return (
    <div
      className={styles.modeRail}
      role="tablist"
      aria-label={m.modes.rail}
      aria-orientation={orientation}
      data-orientation={orientation}
      onKeyDown={handleKeyDown}
    >
      {MODES.map((definition, index) => {
        const isSelected = definition.id === mode;
        return (
          <TooltipTrigger
            key={definition.id}
            label={`${m.modes[definition.id]} · Alt ${definition.shortcut}`}
            position={orientation === "vertical" ? "right" : "bottom"}
          >
            <button
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`mode-tab-${definition.id}`}
              className={`${styles.item} pressable`}
              aria-selected={isSelected}
              aria-controls={panelId}
              aria-label={m.modes[definition.id]}
              aria-keyshortcuts={`Alt+${definition.shortcut}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onModeChange(definition.id)}
            >
              {MODE_ICONS[definition.id]}
            </button>
          </TooltipTrigger>
        );
      })}
    </div>
  );
}
