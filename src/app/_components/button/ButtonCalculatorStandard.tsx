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
  onMouseDown,
  onMouseUp,
  onMouseLeave,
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
      onMouseDown={(event) => {
        setPressed(true);
        onMouseDown?.(event);
      }}
      onMouseUp={(event) => {
        setPressed(false);
        onMouseUp?.(event);
      }}
      onMouseLeave={(event) => {
        setPressed(false);
        onMouseLeave?.(event);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
