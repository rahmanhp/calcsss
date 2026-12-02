export const MAX_INPUT_DIGITS = 15;

/**
 * Applies one keypad key to a plain number string (used by Convert and Currency).
 * Keys: digits, "00", ".", "Backspace", "C", "±".
 */
export function applyNumberInput(value: string, key: string, allowsNegative = true): string {
  const isNegative = value.startsWith("-");
  const digits = isNegative ? value.slice(1) : value;
  const digitCount = digits.replace(".", "").length;

  switch (key) {
    case "C":
      return "0";
    case "Backspace": {
      const next = digits.slice(0, -1);
      if (next === "" || next === "0") return "0";
      return isNegative ? `-${next}` : next;
    }
    case "±":
      if (!allowsNegative || digits === "0") return value;
      return isNegative ? digits : `-${digits}`;
    case ".":
      if (digits.includes(".")) return value;
      return `${value}.`;
    case "00":
      if (digits === "0") return value;
      if (digitCount + 2 > MAX_INPUT_DIGITS) return value;
      return `${value}00`;
    default:
      if (!/^\d$/.test(key)) return value;
      if (digitCount >= MAX_INPUT_DIGITS) return value;
      if (digits === "0") return isNegative ? `-${key}` : key;
      return `${value}${key}`;
  }
}

export function parseNumberInput(value: string): number {
  const parsed = Number(value.endsWith(".") ? value.slice(0, -1) : value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Formats a typed value with thousands separators, keeping a trailing "." or decimals as typed. */
export function formatNumberInput(value: string): string {
  const isNegative = value.startsWith("-");
  const [integerPart, decimalPart] = (isNegative ? value.slice(1) : value).split(".");
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = isNegative ? "−" : "";
  return decimalPart === undefined ? `${sign}${grouped}` : `${sign}${grouped}.${decimalPart}`;
}

/** Formats a computed number for a read-only field, e.g. 7.767123 → "7.767123", 1000000 → "1,000,000". */
export function formatComputedNumber(value: number, maxFractionDigits = 6): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e15 || abs < 10 ** -maxFractionDigits)) {
    return value.toExponential(4).replace("-", "−");
  }
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: maxFractionDigits })
    .format(value)
    .replace("-", "−");
}
