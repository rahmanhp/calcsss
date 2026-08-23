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
