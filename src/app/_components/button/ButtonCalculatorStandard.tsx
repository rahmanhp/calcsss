import type { ButtonHTMLAttributes } from "react";
import { useCalculatorButtonPress } from "@/app/_hooks/useCalculatorButtonPress";
import styles from "./ButtonCalculatorStandard.module.css";

type ButtonCalculatorTheme = "light" | "dark";
type ButtonCalculatorVariant = "brand" | "neutral-primary" | "neutral-secondary";

interface ButtonCalculatorStandardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: ButtonCalculatorTheme;
  variant?: ButtonCalculatorVariant;
  keyBinding?: string | string[];
}

export function ButtonCalculatorStandard({
  theme = "dark",
  variant = "neutral-primary",
  keyBinding,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  children,
  ...props
}: ButtonCalculatorStandardProps) {
  const { pressed, setPressed, buttonRef } = useCalculatorButtonPress(keyBinding);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${styles.buttonCalculatorStandard} pressable`}
      data-theme={theme}
      data-variant={variant}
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
