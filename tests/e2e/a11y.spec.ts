import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ROUTES, openApp } from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Known issues found when this suite was added, waiting for a design decision. Each entry
 * skips one rule on one selector only; remove it once the issue is fixed so the test
 * guards it from then on. Anything not listed here fails the test.
 */
const KNOWN_ISSUES: { rule: string; selector: string; note: string }[] = [
  { rule: "color-contrast", selector: "footer", note: "Footer meta text #6d6d6d on black is 4.05:1" },
  { rule: "color-contrast", selector: "[role='columnheader']", note: "Calendar weekday labels are 2.04:1" },
  { rule: "color-contrast", selector: "[data-outside='true']", note: "Days of the next/previous month are 1.53:1" },
  { rule: "color-contrast", selector: "[aria-label^='Today, ']", note: "Calendar Today pill is 3.9:1" },
  { rule: "color-contrast", selector: "[class*='hint']", note: "Calendar footer date is below 4.5:1" },
  { rule: "scrollable-region-focusable", selector: "[class*='tableWrap']", note: "Guide tables scroll sideways on mobile but cannot get keyboard focus" },
  { rule: "label-content-name-mismatch", selector: "[aria-label^='Version ']", note: "Badge shows v2.0.0, its name says Version 2.0.0" },
];

/** Violations as "rule: selector", minus the known issues above. */
async function newViolations(page: Page) {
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
