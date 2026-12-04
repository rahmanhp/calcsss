import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ROUTES, openApp, pressKeys } from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Violations waiting for a design decision (add one only with Rahman's OK). Each entry skips
 * one rule on one selector; remove it once the issue is fixed so the test guards it again.
 * Anything not listed here fails the test.
 */
const KNOWN_ISSUES: { rule: string; selector: string; note: string }[] = [];

/** Violations as "rule: selector", minus the known issues above. */
async function newViolations(page: Page) {
  // Popovers and sheets fade in; measuring mid-fade reports colors that never stay on screen.
  await page.waitForFunction(() => document
      .getAnimations()
      .every((animation) => animation.playState !== "running" || animation.effect?.getTiming().iterations === Infinity));
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const found: string[] = [];
  for (const { id, nodes } of results.violations) {
    for (const node of nodes) {
      const selector = node.target.join(" ");
      const skips = KNOWN_ISSUES.filter((issue) => issue.rule === id).map((issue) => issue.selector);
      const isKnown = skips.length > 0 && (await page.locator(selector).first().evaluate(
        (element, selectors) => selectors.some((known) => element.closest(known) !== null),
        skips
      ));
      if (!isKnown) found.push(`${id}: ${selector}`);
    }
  }
  return found;
}

for (const { path } of ROUTES) {
  test(`${path} has no new WCAG 2.1 A/AA violations`, async ({ page }) => {
    await openApp(page, path);
    expect(await newViolations(page)).toEqual([]);
  });
}

// One page per script family the translations add: Latin, CJK, Devanagari and Cyrillic.
for (const { path, rail } of [
  { path: "/id/currency-converter", rail: "Mode kalkulator" },
  { path: "/ja/date-calculator", rail: "電卓モード" },
  { path: "/hi/unit-converter", rail: "कैलकुलेटर मोड" },
  { path: "/ru", rail: "Режимы калькулятора" },
]) {
  test(`${path} has no new WCAG 2.1 A/AA violations`, async ({ page }) => {
    await openApp(page, path, rail);
    expect(await newViolations(page)).toEqual([]);
  });
}

test("the date picker and history sheet have no new violations when open", async ({ page, isMobile }) => {
  await openApp(page, "/date-calculator");
  await page.getByRole("button", { name: /^From: .* Choose a date$/ }).click();
  await expect(page.getByRole("dialog", { name: /From/ })).toBeVisible();
  expect(await newViolations(page)).toEqual([]);

  if (isMobile) {
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Open history" }).click();
    await expect(page.getByRole("dialog", { name: "History" })).toBeVisible();
    expect(await newViolations(page)).toEqual([]);
  }
});

test("history with entries and the changelog dialog have no new violations", async ({ page, isMobile }) => {
  await openApp(page, "/");
  await pressKeys(page, ["8", "×", "9", "="]);
  if (isMobile) await page.getByRole("button", { name: "Open history" }).click();
  await expect(page.getByRole("button", { name: "Reuse this result" })).toHaveText("72");
  expect(await newViolations(page)).toEqual([]);

  if (isMobile) await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /open the changelog$/ }).click();
  await expect(page.getByRole("dialog").last()).toBeVisible();
  expect(await newViolations(page)).toEqual([]);
});
