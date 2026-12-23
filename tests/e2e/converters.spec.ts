import { expect, test } from "@playwright/test";
import { openApp, pressKeys } from "./helpers";

test("converts units as you type and swaps them", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/unit-converter");
  const panel = page.getByRole("tabpanel", { name: "Convert" });

  await panel.getByRole("button", { name: "C", exact: true }).click();
  await pressKeys(page, ["5"]);
  await expect(panel.getByRole("button", { name: /^To value: 3\.1068/ })).toBeVisible();

  await panel.getByRole("button", { name: "Swap units" }).click();
  await expect(panel.getByRole("combobox", { name: "From unit" })).toHaveValue("mi");
});

test("temperature converts negative values", async ({ page }) => {
  await openApp(page, "/unit-converter");
  const panel = page.getByRole("tabpanel", { name: "Convert" });
  await panel.getByRole("radio", { name: "Temperature" }).click();
  await panel.getByRole("combobox", { name: "From unit" }).selectOption("c");
  await panel.getByRole("combobox", { name: "To unit" }).selectOption("f");
  await panel.getByRole("button", { name: "C", exact: true }).click();
  await pressKeys(page, ["4", "0", "±"]);
  await expect(panel.getByRole("button", { name: /^To value: −40\b/ })).toBeVisible();
});

test("converts currency with the cached daily rates and shows their date", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/currency-converter");
  const panel = page.getByRole("tabpanel", { name: "Currency" });
  await panel.getByRole("combobox", { name: "From currency" }).selectOption("USD");
  await panel.getByRole("combobox", { name: "To currency" }).selectOption("IDR");
  await panel.getByRole("button", { name: "C", exact: true }).click();
  await pressKeys(page, ["2"]);

  // 2 USD → EUR 1.6 → IDR 32,000 with the mocked rates.
  await expect(panel.getByRole("button", { name: /^To value: 32,?000/ })).toBeVisible();
  await expect(panel.getByText(/Rates as of/)).toContainText("1 Dec 2026");
});

test("the Crypto chip converts coins with live prices and remembers the choice", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/currency-converter");
  const panel = page.getByRole("tabpanel", { name: "Currency" });
  await panel.getByRole("radio", { name: "Crypto" }).click();
  await expect(panel.getByRole("radio", { name: "Crypto" })).toHaveAttribute("aria-checked", "true");
  await panel.getByRole("combobox", { name: "From currency" }).selectOption("BTC");
  await panel.getByRole("combobox", { name: "To currency" }).selectOption("IDR");
  await panel.getByRole("button", { name: "C", exact: true }).click();
  await pressKeys(page, ["2"]);

  // 2 BTC → 200,000 USD → 3,200,000,000 IDR with the mocked prices.
  await expect(panel.getByRole("button", { name: /^To value: 3,200,000,000/ })).toBeVisible();
  await expect(panel.getByText(/Prices as of/)).toContainText("12:00");

  await page.reload();
  await expect(panel.getByRole("radio", { name: "Crypto" })).toHaveAttribute("aria-checked", "true");
  await panel.getByRole("radio", { name: "Fiat" }).click();
  await expect(panel.getByText(/Rates as of/)).toBeVisible();
});

test("a saved crypto pair with a coin that is no longer offered falls back to BTC → USD", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("calcsss-currency-kind", JSON.stringify("crypto"));
    localStorage.setItem("calcsss-crypto-pair", JSON.stringify({ from: "TRX", to: "USD" }));
  });
  await openApp(page, "/currency-converter");
  const panel = page.getByRole("tabpanel", { name: "Currency" });

  await expect(panel.getByRole("combobox", { name: "From currency" })).toHaveValue("BTC");
  await expect(panel.getByRole("combobox", { name: "To currency" })).toHaveValue("USD");
  await expect(panel.getByText("1 BTC = 100,000 USD")).toBeVisible();
  await expect(panel.getByText("No rate for this pair.")).toHaveCount(0);
});

test("crypto prices fall back to CoinGecko when Coinbase is blocked", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/currency-converter");
  await page.route("https://api.coinbase.com/**", (route) => route.abort("blockedbyclient"));
  await page.route("https://api.coingecko.com/**", (route) => route.fulfill({ json: { bitcoin: { usd: 100_000 } } }));
  const panel = page.getByRole("tabpanel", { name: "Currency" });
  await panel.getByRole("radio", { name: "Crypto" }).click();
  await panel.getByRole("combobox", { name: "From currency" }).selectOption("BTC");
  await panel.getByRole("combobox", { name: "To currency" }).selectOption("IDR");

  // 1 BTC → 100,000 USD → 1,600,000,000 IDR with Frankfurter's mocked rates (USD 1.25, IDR 20,000 per EUR).
  await expect(panel.getByRole("button", { name: /^To value: 1,600,000,000/ })).toBeVisible();
  await expect(panel.getByText(/Prices as of/)).toBeVisible();
});
