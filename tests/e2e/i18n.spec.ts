import { expect, test } from "@playwright/test";
import { pressKeys, openApp } from "./helpers";

test("a language URL serves that language: lang, text, title and hreflang", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/id/unit-converter", "Mode kalkulator");

  await expect(page.locator("html")).toHaveAttribute("lang", "id-ID");
  await expect(page).toHaveTitle(/^Konversi Satuan/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Konversi satuan");
  await expect(page.getByRole("tab", { name: "Konversi" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("radiogroup", { name: "Kategori satuan" })).toBeVisible();

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://calcsss.vercel.app/id/unit-converter");
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(11);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://calcsss.vercel.app/unit-converter");
  await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveAttribute("href", "https://calcsss.vercel.app/ja/unit-converter");
});

test("English keeps the unprefixed URLs and /en redirects to them", async ({ page }) => {
  await openApp(page, "/en/date-calculator");
  await expect(page).toHaveURL(/\/date-calculator$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page.getByRole("tab", { name: "Date" })).toHaveAttribute("aria-selected", "true");
});

test("the mode rail and the calculator work inside a language", async ({ page }) => {
  await openApp(page, "/de", "Rechnermodi");
  await pressKeys(page, ["7", "×", "6", "="]);
  await expect(page.getByRole("tabpanel").getByText("42", { exact: true }).first()).toBeVisible();

  await page.getByRole("tab", { name: "Datum" }).click();
  await expect(page).toHaveURL(/\/de\/date-calculator$/);
  await expect(page.getByRole("tabpanel", { name: "Datum" })).toBeVisible();
  // Dates follow the language: German month names.
  await expect(page.getByRole("button", { name: /^Bis: .*Dez.*Datum wählen$/ })).toBeVisible();
});

test("the language switcher opens the same page in another language", { tag: "@critical" }, async ({ page, isMobile }) => {
  await openApp(page, "/currency-converter");

  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name: "日本語" }).click();
  } else {
    await page.getByRole("button", { name: "EN, Choose a language, current: English" }).click();
    await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
    await page.getByRole("link", { name: "日本語" }).click();
  }

  await expect(page).toHaveURL(/\/ja\/currency-converter$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja-JP");
  await expect(page.getByRole("tab", { name: "通貨" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("通貨換算");
});

test("the language menu closes with Escape and gives focus back", async ({ page, isMobile }) => {
  test.skip(isMobile, "The navbar language menu is hidden below 768px");
  await openApp(page, "/");
  const toggle = page.getByRole("button", { name: "EN, Choose a language, current: English" });
  await toggle.click();
  await expect(page.getByRole("list", { name: "Language" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("list", { name: "Language" })).toBeHidden();
  await expect(toggle).toBeFocused();
});

test("an unknown URL in a language shows that language's 404 page", async ({ page }) => {
  const response = await page.goto("/id/tidak-ada");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/^Halaman tidak ditemukan/);
  await expect(page.locator("html")).toHaveAttribute("lang", "id-ID");
  await expect(page.getByRole("heading", { name: "Halaman ini tidak ada" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Konversi" })).toHaveAttribute("href", "/id/unit-converter");
});

test("the sitemap lists every language with alternates", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/id/currency-converter", "/zh/date-calculator", "/ru/scientific-calculator", "/ja"]) {
    expect(xml).toContain(`https://calcsss.vercel.app${path}<`);
  }
  expect(xml).toContain('hreflang="x-default"');
});
