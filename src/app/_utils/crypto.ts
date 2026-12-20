import { type CurrencyRates, fetchLatestRates, loadCachedRates } from "./currency";

/**
 * Crypto prices from Coinbase's public exchange-rates endpoint (no API key): one request returns
 * how much of every crypto and fiat currency one US dollar buys. When Coinbase can't be reached
 * (some networks and browsers block it), CoinGecko's public price endpoint is used instead, with
 * fiat currencies taken from the Frankfurter rates. Prices move all day, so a cached copy is
 * reused for a few minutes only; offline, the last copy still converts.
 */
export const COINBASE_RATES_API = "https://api.coinbase.com/v2/exchange-rates?currency=USD";
export const COINGECKO_PRICE_API = "https://api.coingecko.com/api/v3/simple/price";
export const CRYPTO_RATES_KEY = "calcsss-crypto-rates";
export const CRYPTO_RATES_MAX_AGE_MS = 5 * 60 * 1000;

/**
 * Popular coins Coinbase prices, roughly in market-cap order; the select lists them before fiat
 * currencies. Only list a coin that Coinbase's exchange-rates response includes (TRX was dropped
 * there in December 2026, so LINK took its place).
 */
export const CRYPTO_NAMES: Record<string, string> = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  USDT: "Tether",
  XRP: "XRP",
  BNB: "BNB",
  SOL: "Solana",
  USDC: "USD Coin",
  DOGE: "Dogecoin",
  ADA: "Cardano",
  LINK: "Chainlink",
};

export const CRYPTO_CODES = Object.keys(CRYPTO_NAMES);

/** CoinGecko ids of the listed coins (the fallback source). */
export const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  USDT: "tether",
  XRP: "ripple",
  BNB: "binancecoin",
  SOL: "solana",
  USDC: "usd-coin",
  DOGE: "dogecoin",
  ADA: "cardano",
  LINK: "chainlink",
};

/** A blocked request can hang instead of failing; give up early so the fallback still runs. */
const REQUEST_TIMEOUT_MS = 8000;

const STABLECOINS = new Set(["USDT", "USDC"]);

export function isCryptoCode(code: string): boolean {
  return code in CRYPTO_NAMES;
}

/** Coins are split into tiny amounts (1 BTC = 100,000,000 satoshi), so they keep 8 decimals. */
export function getCryptoFractionDigits(code: string): number {
  return STABLECOINS.has(code) ? 4 : 8;
}

interface CoinbaseRatesResponse {
  data: { currency: string; rates: Record<string, string> };
}

function isCurrencyRates(value: unknown): value is CurrencyRates {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CurrencyRates>;
  return typeof candidate.base === "string" && typeof candidate.fetchedAt === "number" && !!candidate.rates;
}

export function loadCachedCryptoRates(): CurrencyRates | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CRYPTO_RATES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isCurrencyRates(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function isCryptoRatesFresh(rates: CurrencyRates | null, now: number = Date.now()): boolean {
  return !!rates && now - rates.fetchedAt >= 0 && now - rates.fetchedAt < CRYPTO_RATES_MAX_AGE_MS;
}

/**
 * Keeps the listed coins plus the given fiat currencies (the ones Frankfurter knows), so the
 * select stays short and every name is known.
 */
export function parseCoinbaseRates(data: CoinbaseRatesResponse, fiatCodes: string[], fetchedAt: number): CurrencyRates {
  const wanted = new Set([...CRYPTO_CODES, ...fiatCodes]);
  const rates: Record<string, number> = {};
  for (const [code, value] of Object.entries(data.data.rates)) {
    const rate = Number(value);
    if (wanted.has(code) && Number.isFinite(rate) && rate > 0) rates[code] = rate;
  }
  rates[data.data.currency] = 1;
  const at = new Date(fetchedAt);
  const date = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
  return { base: data.data.currency, date, rates, fetchedAt };
}

type CoinGeckoPriceResponse = Record<string, { usd?: number }>;

export function getCoinGeckoUrl(): string {
  return `${COINGECKO_PRICE_API}?ids=${Object.values(COINGECKO_IDS).join(",")}&vs_currencies=usd`;
}

/**
 * CoinGecko gives each coin's price in dollars; fiat currencies come from the Frankfurter rates
 * (any base), turned into "units per one US dollar" like Coinbase's response.
 */
export function parseCoinGeckoRates(
  data: CoinGeckoPriceResponse,
  fiat: CurrencyRates,
  fiatCodes: string[],
  fetchedAt: number
): CurrencyRates {
  const rates: Record<string, number> = {};
  const usdPerBase = fiat.rates.USD;
  if (usdPerBase) {
    for (const code of fiatCodes) {
      const rate = fiat.rates[code] / usdPerBase;
      if (Number.isFinite(rate) && rate > 0) rates[code] = rate;
    }
  }
  for (const [code, id] of Object.entries(COINGECKO_IDS)) {
    const price = data[id]?.usd;
    if (typeof price === "number" && Number.isFinite(price) && price > 0) rates[code] = 1 / price;
  }
  rates.USD = 1;
  const at = new Date(fetchedAt);
  const date = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`;
  return { base: "USD", date, rates, fetchedAt };
}

function withTimeout(): RequestInit | undefined {
  return typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
    ? { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
    : undefined;
}

function hasCoins(rates: CurrencyRates): boolean {
  return CRYPTO_CODES.some((code) => code in rates.rates);
}

async function fetchFromCoinbase(fiatCodes: string[], fetcher: typeof fetch): Promise<CurrencyRates> {
  const response = await fetcher(COINBASE_RATES_API, withTimeout());
  if (!response.ok) throw new Error(`Crypto rates request failed (${response.status})`);
  const rates = parseCoinbaseRates((await response.json()) as CoinbaseRatesResponse, fiatCodes, Date.now());
  if (!hasCoins(rates)) throw new Error("Crypto rates response has no coins");
  return rates;
}

async function fetchFromCoinGecko(fiatCodes: string[], fetcher: typeof fetch): Promise<CurrencyRates> {
  const response = await fetcher(getCoinGeckoUrl(), withTimeout());
  if (!response.ok) throw new Error(`Crypto prices request failed (${response.status})`);
  const data = (await response.json()) as CoinGeckoPriceResponse;
  const fiat = loadCachedRates() ?? (await fetchLatestRates(fetcher).catch(() => null));
  const rates = parseCoinGeckoRates(data, fiat ?? { base: "USD", date: "", rates: { USD: 1 }, fetchedAt: 0 }, fiatCodes, Date.now());
  if (!hasCoins(rates)) throw new Error("Crypto prices response has no coins");
  return rates;
}

/** Once Coinbase fails in this visit (often blocked on the network), go straight to CoinGecko. */
let coinbaseUnavailable = false;

/** Test hook: forget that Coinbase failed. */
export function resetCryptoSource() {
  coinbaseUnavailable = false;
}

/** Coinbase first; CoinGecko when Coinbase fails, is blocked or times out. */
export async function fetchCryptoRates(fiatCodes: string[], fetcher: typeof fetch = fetch): Promise<CurrencyRates> {
  let rates: CurrencyRates | null = null;
  let firstError: unknown = null;
  if (!coinbaseUnavailable) {
    try {
      rates = await fetchFromCoinbase(fiatCodes, fetcher);
    } catch (error) {
      coinbaseUnavailable = true;
      firstError = error;
    }
  }
  if (!rates) {
    try {
      rates = await fetchFromCoinGecko(fiatCodes, fetcher);
    } catch (error) {
      // Let Coinbase try again next time; the error names the first source that failed.
      coinbaseUnavailable = false;
      throw firstError ?? error;
    }
  }
  try {
    localStorage.setItem(CRYPTO_RATES_KEY, JSON.stringify(rates));
  } catch {
    // Storage full or blocked: the prices still work for this visit.
  }
  return rates;
}

/** Coins first (market-cap order), then fiat currencies A–Z. */
export function getCryptoOptionCodes(rates: CurrencyRates | null, fiatCodes: string[]): string[] {
  const available = rates ? new Set(Object.keys(rates.rates)) : null;
  const coins = CRYPTO_CODES.filter((code) => !available || available.has(code));
  const fiat = [...fiatCodes].sort().filter((code) => !available || available.has(code));
  return [...coins, ...fiat];
}
