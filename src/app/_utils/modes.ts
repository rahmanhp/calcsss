import { stripLocale } from "@/app/_i18n/config";

export type CalculatorMode = "standard" | "scientific" | "convert" | "currency" | "date";

export interface ModeDefinition {
  id: CalculatorMode;
  label: string;
  /** Route that renders this mode; also its canonical URL. */
  path: string;
  /** Alt + digit jumps to the mode. */
  shortcut: string;
}

export const MODES: ModeDefinition[] = [
  { id: "standard", label: "Standard", path: "/", shortcut: "1" },
  { id: "scientific", label: "Scientific", path: "/scientific-calculator", shortcut: "2" },
  { id: "convert", label: "Convert", path: "/unit-converter", shortcut: "3" },
  { id: "currency", label: "Currency", path: "/currency-converter", shortcut: "4" },
  { id: "date", label: "Date", path: "/date-calculator", shortcut: "5" },
];

export function getModeDefinition(mode: CalculatorMode): ModeDefinition {
  return MODES.find((definition) => definition.id === mode) ?? MODES[0];
}

/** Works with or without a language prefix: `/id/unit-converter` and `/unit-converter` are both Convert. */
export function getModeFromPathname(pathname: string | null): CalculatorMode {
  const path = stripLocale(pathname ?? "/");
  const normalized = path !== "/" ? path.replace(/\/$/, "") : "/";
  return MODES.find((definition) => definition.path === normalized)?.id ?? "standard";
}

/** Standard and Scientific share the expression, display, memory and history. */
export function isExpressionMode(mode: CalculatorMode): boolean {
  return mode === "standard" || mode === "scientific";
}
