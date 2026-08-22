import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import styles from "./ButtonCalculatorScientific.module.css";

type ButtonCalculatorTheme = "light" | "dark";
type ButtonCalculatorVariant = "brand" | "neutral-primary" | "neutral-secondary";

interface ButtonCalculatorScientificProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: ButtonCalculatorTheme;
  variant?: ButtonCalculatorVariant;
  keyBinding?: string | string[];
}

export function ButtonCalculatorScientific({
  theme = "dark",
  variant = "neutral-primary",
  keyBinding,
  onMouseDown,
  onMouseUp,
  onMouseLeave,
  children,
  ...props
}: ButtonCalculatorScientificProps) {
  const [pressed, setPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!keyBinding) return;
    const keys = (Array.isArray(keyBinding) ? keyBinding : [keyBinding]).map((key) => key.toLowerCase());

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (!keys.includes(event.key.toLowerCase())) return;
      event.preventDefault();
      setPressed(true);
      buttonRef.current?.click();
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!keys.includes(event.key.toLowerCase())) return;
      setPressed(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [keyBinding]);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.buttonCalculatorScientific}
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
