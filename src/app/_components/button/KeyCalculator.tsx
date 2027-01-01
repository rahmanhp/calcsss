import type { ButtonHTMLAttributes } from "react";
import { useCalculatorButtonPress } from "@/app/_hooks/useCalculatorButtonPress";
import { getKeyName } from "@/app/_utils/keyName";
import styles from "./KeyCalculator.module.css";

export type KeyCalculatorVariant = "number" | "function" | "operator" | "equals";
export type KeyCalculatorSize = "regular" | "compact";

interface KeyCalculatorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: KeyCalculatorVariant;
  size?: KeyCalculatorSize;
  /** Highlights a toggle key (INV) while it is on. */
  active?: boolean;
  keyBinding?: string | string[];
}

export function KeyCalculator({
  variant = "number",
  size = "regular",
  active = false,
  keyBinding,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  children,
  "aria-label": label,
  ...props
}: KeyCalculatorProps) {
  const { pressed, setPressed, buttonRef } = useCalculatorButtonPress(keyBinding);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${styles.key} pressable`}
      data-variant={variant}
      data-size={size}
      data-active={active}
      data-pressed={pressed}
      onPointerDown={(event) => {
        setPressed(true);
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        setPressed(false);
        onPointerUp?.(event);
      }}
      onPointerLeave={(event) => {
        setPressed(false);
        onPointerLeave?.(event);
      }}
      onPointerCancel={(event) => {
        setPressed(false);
        onPointerCancel?.(event);
      }}
      {...props}
      aria-label={getKeyName(children, label)}
    >
      {children}
    </button>
  );
}
