/**
 * Daily reference rates from Frankfurter (https://frankfurter.dev): free, no API key,
 * published once per working day around 16:00 CET. Rates are fetched client-side,
 * cached in LocalStorage and refetched at most once per day.
 */
export const FRANKFURTER_API = "https://api.frankfurter.dev/v1";
export const CURRENCY_RATES_KEY = "calcsss-currency-rates";

export const CURRENCY_NAMES: Record<string, string> = {
  AUD: "Australian Dollar",
  BGN: "Bulgarian Lev",
  BRL: "Brazilian Real",
  CAD: "Canadian Dollar",
  CHF: "Swiss Franc",
  CNY: "Chinese Yuan",
  CZK: "Czech Koruna",
  DKK: "Danish Krone",
  EUR: "Euro",
  GBP: "British Pound",
  HKD: "Hong Kong Dollar",
  HUF: "Hungarian Forint",
  IDR: "Indonesian Rupiah",
  ILS: "Israeli New Shekel",
  INR: "Indian Rupee",
  ISK: "Icelandic Króna",
  JPY: "Japanese Yen",
  KRW: "South Korean Won",
  MXN: "Mexican Peso",
  MYR: "Malaysian Ringgit",
  NOK: "Norwegian Krone",
  NZD: "New Zealand Dollar",
  PHP: "Philippine Peso",
  PLN: "Polish Złoty",
  RON: "Romanian Leu",
  SEK: "Swedish Krona",
  SGD: "Singapore Dollar",
  THB: "Thai Baht",
  TRY: "Turkish Lira",
  USD: "US Dollar",
  ZAR: "South African Rand",
};

export interface CurrencyRates {
  /** Base currency of `rates` (Frankfurter's default, EUR). */
  base: string;
  /** Publication date of the rates (YYYY-MM-DD), not the fetch time. */
  date: string;
  /** Units of each currency per one base unit; includes the base itself as 1. */
  rates: Record<string, number>;
  /** When this copy was fetched (ms since epoch). */
  fetchedAt: number;
}

interface FrankfurterLatestResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

function isCurrencyRates(value: unknown): value is CurrencyRates {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CurrencyRates>;
  return (
    typeof candidate.base === "string" &&
    typeof candidate.date === "string" &&
    typeof candidate.fetchedAt === "number" &&
    !!candidate.rates &&
    typeof candidate.rates === "object"
  );
}

export function loadCachedRates(): CurrencyRates | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CURRENCY_RATES_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isCurrencyRates(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function toLocalDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** Cached rates are reused for the rest of the calendar day they were fetched on. */
export function isRatesFresh(rates: CurrencyRates | null, now: number = Date.now()): boolean {
  return !!rates && toLocalDayKey(rates.fetchedAt) === toLocalDayKey(now);
}

export async function fetchLatestRates(fetcher: typeof fetch = fetch): Promise<CurrencyRates> {
  const response = await fetcher(`${FRANKFURTER_API}/latest`);
  if (!response.ok) throw new Error(`Rates request failed (${response.status})`);
  const data = (await response.json()) as FrankfurterLatestResponse;
  const rates: CurrencyRates = {
    base: data.base,
    date: data.date,
    rates: { ...data.rates, [data.base]: 1 },
    fetchedAt: Date.now(),
  };
  try {
    localStorage.setItem(CURRENCY_RATES_KEY, JSON.stringify(rates));
  } catch {
    // Storage full or blocked: the rates still work for this visit.
  }
  return rates;
}

export function convertCurrency(amount: number, from: string, to: string, rates: CurrencyRates): number | null {
  const fromRate = rates.rates[from];
  const toRate = rates.rates[to];
  if (!fromRate || !toRate) return null;
  return (amount / fromRate) * toRate;
}

export function getCurrencyCodes(rates: CurrencyRates | null): string[] {
  const codes = rates ? Object.keys(rates.rates) : Object.keys(CURRENCY_NAMES);
  return [...new Set(codes)].sort();
}

export function getCurrencyName(code: string): string {
  return CURRENCY_NAMES[code] ?? code;
}

/** Currencies without minor units in everyday use show no decimals. */
export function getCurrencyFractionDigits(code: string): number {
  return ["IDR", "JPY", "KRW", "HUF", "ISK"].includes(code) ? 0 : 2;
}
