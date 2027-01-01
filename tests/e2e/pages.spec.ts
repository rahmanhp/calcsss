import { expect, test } from "@playwright/test";
import { ROUTES, openApp } from "./helpers";

for (const { path, mode } of ROUTES) {
  test(`${path} opens ${mode} with its own title, heading and guide`, { tag: "@critical" }, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await openApp(page, path);

    await expect(page).toHaveTitle(/Calcsss/);
    await expect(page.getByRole("tab", { name: mode })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: mode })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    // iOS names the Home Screen icon from this tag, not from the long page title.
    await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "Calcsss");
    await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    expect(errors).toEqual([]);
  });
}

test("a page built last year still matches its HTML", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openApp(page, "/");
  await page.clock.setFixedTime(new Date("2099-01-01T12:00:00Z"));
  await page.reload();
  await page.getByRole("tablist", { name: "Calculator modes" }).waitFor();
  expect(errors).toEqual([]);
});

test("the mode rail changes the route", { tag: "@critical" }, async ({ page }) => {
  await openApp(page, "/");
  await page.getByRole("tab", { name: "Date" }).click();
  await expect(page).toHaveURL(/\/date-calculator$/);
  await expect(page.getByRole("tabpanel", { name: "Date" })).toBeVisible();
});

test("Alt + number switches modes", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard shortcuts are for devices with a keyboard");
  await openApp(page, "/");
  await page.keyboard.press("Alt+2");
  await expect(page).toHaveURL(/\/scientific-calculator$/);
  await page.keyboard.press("Alt+3");
  await expect(page).toHaveURL(/\/unit-converter$/);
});

test("robots.txt, sitemap and manifest are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap:");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  for (const { path } of ROUTES.filter((route) => route.path !== "/")) expect(xml).toContain(path);

  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  const { short_name, icons } = await manifest.json();
  expect(short_name).toBe("Calcsss");
  expect(icons.some((icon: { purpose?: string }) => icon.purpose === "maskable")).toBe(true);
  for (const { src } of icons) expect((await request.get(src)).ok(), src).toBe(true);
});

test("the changelog loads when it opens and can be retried", async ({ page }) => {
  await openApp(page, "/");
  expect(await page.content()).not.toContain("changelogEntries");
  await page.route("**/changelog.json", (route) => route.abort());
  await page.getByRole("button", { name: /open the changelog$/ }).click();
  const dialog = page.getByRole("dialog", { name: "Changelog" });
  await expect(dialog.getByRole("alert")).toContainText("Changelog unavailable");

  await page.unroute("**/changelog.json");
  await dialog.getByRole("button", { name: "Retry" }).click();
  await expect(dialog.getByText("Latest", { exact: true })).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("shortcut hints follow the device: hidden on touch, Option on a Mac", async ({ page, isMobile }) => {
  await openApp(page, "/");
  const hint = page.locator("#calculator-panel header kbd");
  if (isMobile) {
    await expect(hint).toBeHidden();
    // A keyboard attached to a tablet brings the hints back.
    await page.keyboard.press("Tab");
    await expect(hint).toBeVisible();
    return;
  }
  await expect(hint).toHaveText(/Alt/, { useInnerText: true });
  await page.evaluate(() => (document.documentElement.dataset.kbd = "mac"));
  await expect(hint).toHaveText("⌥ 1", { useInnerText: true });
});

test("an unknown URL shows the 404 page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  // Complete in the HTML itself, before any JavaScript, and kept out of search.
  const html = (await response?.text()) ?? "";
  expect(html).toMatch(/<h1[^>]*>This page doesn(&#x27;|')t exist/);
  expect(html.match(/<meta name="robots"[^>]*>/g)).toEqual(['<meta name="robots" content="noindex"/>']);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page doesn't exist" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
});

test("the IndexNow key file is served as plain text at the site root", async ({ request }) => {
  // The key is public by design (IndexNow checks it at this URL); .github/workflows/indexnow.yml uses it.
  const key = "03fd93617de2b89151bf54acf936d41c";
  const response = await request.get(`/${key}.txt`, { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect((await response.text()).trim()).toBe(key);
});
