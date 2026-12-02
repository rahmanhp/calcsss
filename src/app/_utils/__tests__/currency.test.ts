// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  convertCurrency,
  CURRENCY_RATES_KEY,
  fetchLatestRates,
  getCurrencyCodes,
  getCurrencyFractionDigits,
  isRatesFresh,
  loadCachedRates,
  type CurrencyRates,
} from "@/app/_utils/currency";

const RATES: CurrencyRates = {
  base: "EUR",
  date: "2026-12-01",
  rates: { EUR: 1, USD: 1.05, IDR: 17_062.5 },
  fetchedAt: new Date(2026, 11, 2, 9, 0).getTime(),
};

afterEach(() => {
  localStorage.clear();
});

describe("convertCurrency", () => {
  it("converts through the base currency", () => {
    expect(convertCurrency(1, "USD", "IDR", RATES)).toBeCloseTo(16_250, 6);
    expect(convertCurrency(1_000_000, "IDR", "USD", RATES)).toBeCloseTo(61.538461, 5);
    expect(convertCurrency(10, "EUR", "USD", RATES)).toBeCloseTo(10.5, 9);
  });

  it("returns null for an unknown currency", () => {
    expect(convertCurrency(1, "USD", "XYZ", RATES)).toBeNull();
  });
});

describe("rate cache", () => {
  it("is fresh only on the day it was fetched", () => {
    expect(isRatesFresh(RATES, new Date(2026, 11, 2, 23, 59).getTime())).toBe(true);
    expect(isRatesFresh(RATES, new Date(2026, 11, 3, 0, 1).getTime())).toBe(false);
    expect(isRatesFresh(null)).toBe(false);
  });

  it("stores fetched rates with the API's date and the base as 1", async () => {
    const fetcher = vi.fn(async () =>
      new Response(JSON.stringify({ amount: 1, base: "EUR", date: "2026-12-01", rates: { USD: 1.05 } }), { status: 200 })
    );
    const rates = await fetchLatestRates(fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledWith("https://api.frankfurter.dev/v1/latest");
    expect(rates.date).toBe("2026-12-01");
    expect(rates.rates).toEqual({ USD: 1.05, EUR: 1 });
    expect(loadCachedRates()?.rates.USD).toBe(1.05);
  });

  it("throws on a failed request and keeps the old cache", async () => {
    localStorage.setItem(CURRENCY_RATES_KEY, JSON.stringify(RATES));
    const fetcher = vi.fn(async () => new Response("nope", { status: 503 }));
    await expect(fetchLatestRates(fetcher as unknown as typeof fetch)).rejects.toThrow();
    expect(loadCachedRates()?.date).toBe("2026-12-01");
  });

  it("ignores a malformed cache", () => {
    localStorage.setItem(CURRENCY_RATES_KEY, "{\"oops\":true}");
    expect(loadCachedRates()).toBeNull();
  });
});

describe("currency helpers", () => {
  it("lists codes from the rates, sorted", () => {
    expect(getCurrencyCodes(RATES)).toEqual(["EUR", "IDR", "USD"]);
    expect(getCurrencyCodes(null)).toContain("USD");
  });

  it("shows no decimals for rupiah and yen", () => {
    expect(getCurrencyFractionDigits("IDR")).toBe(0);
    expect(getCurrencyFractionDigits("JPY")).toBe(0);
    expect(getCurrencyFractionDigits("USD")).toBe(2);
  });
});
