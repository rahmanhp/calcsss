import type { ButtonHTMLAttributes } from "react";
import { useCalculatorButtonPress } from "@/app/_hooks/useCalculatorButtonPress";
import styles from "./KeyCalculator.module.css";

export type KeyCalculatorVariant = "number" | "function" | "operator" | "equals";
export type KeyCalculatorSize = "regular" | "compact";

interface KeyCalculatorProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: KeyCalculatorVariant;
  size?: KeyCalculatorSize;
  /** Highlights a toggle key (INV) while it is on. */
  active?: boolean;
  keyBinding?: string | string[];
  /** Spans the whole keypad row (Backspace). */
  wide?: boolean;
}

export function KeyCalculator({
  variant = "number",
  size = "regular",
  active = false,
  wide = false,
  keyBinding,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  children,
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
      data-wide={wide || undefined}
      data-hit-area={wide || undefined}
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
    >
      {children}
    </button>
  );
}
