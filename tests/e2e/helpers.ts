import type { Page } from "@playwright/test";
import { LOCALES, localizePath, type Locale } from "../../src/app/_i18n/config";
import { MESSAGES } from "../../src/app/_i18n/messages";

export const ROUTES = [
  { path: "/", mode: "Standard" },
  { path: "/scientific-calculator", mode: "Scientific" },
  { path: "/unit-converter", mode: "Convert" },
  { path: "/currency-converter", mode: "Currency" },
  { path: "/date-calculator", mode: "Date" },
] as const;

/** Every mode in every other language, with the name of its mode rail. A new language or mode is in here by itself. */
export const TRANSLATED_ROUTES = LOCALES.filter((locale): locale is Exclude<Locale, "en"> => locale !== "en").flatMap((locale) =>
  ROUTES.map(({ path }) => ({ path: localizePath(path, locale), rail: MESSAGES[locale].modes.rail }))
);

/** Today in every test, so dates and "Today" labels never depend on the day the suite runs. */
export const TODAY = new Date("2026-12-02T12:00:00Z");

/** Fixed Frankfurter response: the currency mode never reaches the real API in tests. */
export const MOCK_RATES = {
  amount: 1,
  base: "EUR",
  date: "2026-12-01",
  rates: { USD: 1.25, IDR: 20000, GBP: 0.85, JPY: 160 },
};

/** Fixed Coinbase response (units per 1 USD): crypto mode never reaches the real API in tests. */
export const MOCK_CRYPTO_RATES = {
  data: { currency: "USD", rates: { BTC: "0.00001", ETH: "0.0004", USDT: "1", IDR: "16000", EUR: "0.8" } },
};

/** Opens a route with a fixed clock and mocked rates, and waits for the calculator to hydrate. */
export async function openApp(page: Page, path: string, railName = "Calculator modes") {
  await page.clock.setFixedTime(TODAY);
  await page.route("https://api.frankfurter.dev/**", (route) => route.fulfill({ json: MOCK_RATES }));
  await page.route("https://api.coinbase.com/**", (route) => route.fulfill({ json: MOCK_CRYPTO_RATES }));
  // Vercel Analytics and Speed Insights only exist on Vercel; keep the console clean locally.
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.getByRole("tablist", { name: railName }).waitFor();
}

export async function pressKeys(page: Page, keys: string[]) {
  const panel = page.getByRole("tabpanel");
  for (const key of keys) await panel.getByRole("button", { name: key, exact: true }).click();
}
