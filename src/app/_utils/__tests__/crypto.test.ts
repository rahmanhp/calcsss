// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { convertCurrency } from "@/app/_utils/currency";
import {
  CRYPTO_CODES,
  CRYPTO_RATES_KEY,
  getCoinGeckoUrl,
  resetCryptoSource,
  fetchCryptoRates,
  getCryptoFractionDigits,
  getCryptoOptionCodes,
  isCryptoRatesFresh,
  loadCachedCryptoRates,
  parseCoinbaseRates,
} from "@/app/_utils/crypto";

const RESPONSE = {
  data: { currency: "USD", rates: { BTC: "0.00001", ETH: "0.0004", IDR: "16000", EUR: "0.9", AED: "3.67", XYZ: "abc" } },
};
const FETCHED_AT = new Date(2026, 11, 2, 14, 32).getTime();

afterEach(() => {
  resetCryptoSource();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("parseCoinbaseRates", () => {
  it("keeps the listed coins and the given fiat currencies, as numbers", () => {
    const rates = parseCoinbaseRates(RESPONSE, ["IDR", "EUR"], FETCHED_AT);
    expect(rates).toEqual({
      base: "USD",
      date: "2026-12-02",
      rates: { BTC: 0.00001, ETH: 0.0004, IDR: 16000, EUR: 0.9, USD: 1 },
      fetchedAt: FETCHED_AT,
    });
  });

  it("converts coins to fiat and to each other through the dollar", () => {
    const rates = parseCoinbaseRates(RESPONSE, ["IDR", "EUR"], FETCHED_AT);
    expect(convertCurrency(1, "BTC", "USD", rates)).toBeCloseTo(100_000, 6);
    expect(convertCurrency(1, "BTC", "IDR", rates)).toBeCloseTo(1_600_000_000, 2);
    expect(convertCurrency(1, "BTC", "ETH", rates)).toBeCloseTo(40, 9);
  });
});

describe("CRYPTO_CODES", () => {
  it("lists ten coins, with LINK in place of TRX (Coinbase no longer prices TRX)", () => {
    expect(CRYPTO_CODES).toHaveLength(10);
    expect(CRYPTO_CODES).toContain("LINK");
    expect(CRYPTO_CODES).not.toContain("TRX");
  });
});

describe("crypto cache", () => {
  it("is fresh for five minutes only", () => {
    const rates = parseCoinbaseRates(RESPONSE, [], FETCHED_AT);
    expect(isCryptoRatesFresh(rates, FETCHED_AT + 4 * 60_000)).toBe(true);
    expect(isCryptoRatesFresh(rates, FETCHED_AT + 5 * 60_000)).toBe(false);
    expect(isCryptoRatesFresh(null)).toBe(false);
  });

  it("stores fetched prices and reads them back", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => RESPONSE });
    const rates = await fetchCryptoRates(["IDR"], fetcher as unknown as typeof fetch);
    expect(fetcher.mock.calls[0][0]).toBe("https://api.coinbase.com/v2/exchange-rates?currency=USD");
    expect(loadCachedCryptoRates()).toEqual(rates);
    expect(localStorage.getItem(CRYPTO_RATES_KEY)).not.toBeNull();
  });

  it("falls back to CoinGecko with Frankfurter fiat rates when Coinbase is blocked", async () => {
    localStorage.setItem(
      "calcsss-currency-rates",
      JSON.stringify({ base: "EUR", date: "2026-12-18", rates: { EUR: 1, USD: 1.25, IDR: 20000 }, fetchedAt: FETCHED_AT })
    );
    const fetcher = vi.fn(async (url: string) => {
      if (url.startsWith("https://api.coinbase.com")) throw new TypeError("Load failed");
      return { ok: true, json: async () => ({ bitcoin: { usd: 100_000 }, chainlink: { usd: 8 } }) };
    });
    const rates = await fetchCryptoRates(["IDR", "EUR"], fetcher as unknown as typeof fetch);
    expect(fetcher.mock.calls[1][0]).toBe(getCoinGeckoUrl());
    expect(rates.base).toBe("USD");
    expect(convertCurrency(1, "BTC", "USD", rates)).toBeCloseTo(100_000, 6);
    expect(convertCurrency(1, "BTC", "IDR", rates)).toBeCloseTo(1_600_000_000, 2);
    expect(convertCurrency(1, "LINK", "EUR", rates)).toBeCloseTo(6.4, 9);
    expect(loadCachedCryptoRates()).toEqual(rates);

    // Later refreshes in the same visit skip the blocked source.
    await fetchCryptoRates(["IDR", "EUR"], fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(fetcher.mock.calls[2][0]).toBe(getCoinGeckoUrl());
  });

  it("throws when the request fails", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchCryptoRates([], fetcher as unknown as typeof fetch)).rejects.toThrow("503");
  });
});

describe("options", () => {
  it("lists coins first, then the fiat currencies that have a price", () => {
    const rates = parseCoinbaseRates(RESPONSE, ["IDR", "EUR"], FETCHED_AT);
    expect(getCryptoOptionCodes(rates, ["IDR", "EUR", "USD", "GBP"])).toEqual(["BTC", "ETH", "EUR", "IDR", "USD"]);
  });

  it("keeps 8 decimals for coins and 4 for stablecoins", () => {
    expect(getCryptoFractionDigits("BTC")).toBe(8);
    expect(getCryptoFractionDigits("USDT")).toBe(4);
  });
});
