import type { ButtonHTMLAttributes, ReactNode } from "react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./ButtonIconHelper.module.css";

type ButtonIconHelperTheme = "light" | "dark";

interface ButtonIconHelperProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  theme?: ButtonIconHelperTheme;
  inverse?: boolean;
  disabled?: boolean;
}

export function ButtonIconHelper({
  icon,
  label,
  theme = "dark",
  inverse = false,
  disabled = false,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: ButtonIconHelperProps) {
  const { pressableProps } = usePressableProps<HTMLButtonElement>({
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
  });

  return (
    <button
      type="button"
      className={`${styles.buttonIconHelper} pressable`}
      aria-label={label}
      data-theme={theme}
      data-inverse={inverse}
      disabled={disabled}
      {...pressableProps}
      {...props}
    >
      {icon}
    </button>
  );
}
