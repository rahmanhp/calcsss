const MEMORY_STORAGE_KEY = "calcsss-memory";

export function loadMemory(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveMemory(value: number): number {
  if (typeof window === "undefined") return value;
  localStorage.setItem(MEMORY_STORAGE_KEY, String(value));
  return value;
}

export function clearMemory(): number {
  if (typeof window === "undefined") return 0;
  localStorage.removeItem(MEMORY_STORAGE_KEY);
  return 0;
}

/** Short memory value for the "M …" status chip, e.g. 12, 1,250, 3.14159, 1.2e+21. */
export function formatMemoryValue(value: number): string {
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-6)) return value.toExponential(2).replace("-", "−");
  const formatted = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 8 }).format(value);
  return formatted.replace("-", "−");
}
