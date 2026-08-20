import styles from "./Tooltip.module.css";

type TooltipTheme = "light" | "dark";

interface TooltipProps {
  message: string;
  theme?: TooltipTheme;
}

export function Tooltip({ message, theme = "dark" }: TooltipProps) {
  return (
    <div className={styles.tooltip} data-theme={theme} role="tooltip">
      <span className={styles.label}>{message}</span>
    </div>
  );
}
