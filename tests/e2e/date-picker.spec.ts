import { expect, test } from "@playwright/test";
import { openApp } from "./helpers";

test("picks a date from the calendar and updates the difference", { tag: "@critical" }, async ({ page, isMobile }) => {
  await openApp(page, "/date-calculator");
  const panel = page.getByRole("tabpanel", { name: "Date" });
  await panel.getByRole("button", { name: /^From: .* Choose a date$/ }).click();

  // A popover from 1024px up, a bottom sheet below.
  const picker = page.getByRole("dialog", { name: /From/ });
  await expect(picker).toBeVisible();
  await expect(picker.getByRole("gridcell", { name: "Thursday, 1 January 2026" })).toBeFocused();

  await picker.getByRole("button", { name: "Next month" }).click();
  await picker.getByRole("gridcell", { name: "Sunday, 1 February 2026" }).click();
  await expect(picker).toBeHidden();
  await expect(panel.getByRole("button", { name: /^From: Sunday, 1 February 2026/ })).toBeVisible();
  await expect(panel.getByRole("status")).toContainText("10 months, 1 day");

  if (!isMobile) await expect(panel.getByRole("button", { name: /^From: / })).toBeFocused();
});

test("the calendar works with the keyboard and closes with Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "Keyboard navigation is checked on desktop");
  await openApp(page, "/date-calculator");
  const panel = page.getByRole("tabpanel", { name: "Date" });
  const trigger = panel.getByRole("button", { name: /^From: .* Choose a date$/ });
  await trigger.click();
  const picker = page.getByRole("dialog", { name: /From/ });

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(picker.getByRole("gridcell", { name: "Friday, 9 January 2026" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the month list jumps to another month", async ({ page }) => {
  await openApp(page, "/date-calculator");
  await page.getByRole("tabpanel", { name: "Date" }).getByRole("button", { name: /^To: .* Choose a date$/ }).click();
  const picker = page.getByRole("dialog", { name: /To/ });

  await picker.getByRole("button", { name: "December 2026, choose a month" }).click();
  await picker.getByRole("gridcell", { name: "March 2026" }).click();
  await expect(picker.getByRole("grid", { name: "March 2026" })).toBeVisible();
  await picker.getByRole("button", { name: /^Today, / }).click();
  await expect(picker).toBeHidden();
});

test("the year list jumps to a far-off year", async ({ page }) => {
  await openApp(page, "/date-calculator");
  await page.getByRole("tabpanel", { name: "Date" }).getByRole("button", { name: /^To: .* Choose a date$/ }).click();
  const picker = page.getByRole("dialog", { name: /To/ });

  await picker.getByRole("button", { name: "December 2026, choose a month" }).click();
  await picker.getByRole("button", { name: "2026, choose a year" }).click();
  await expect(picker.getByRole("grid", { name: "2016–2027" })).toBeVisible();
  await picker.getByRole("button", { name: "Next 12 years" }).click();
  await picker.getByRole("gridcell", { name: "2031" }).click();
  await picker.getByRole("gridcell", { name: "March 2031" }).click();
  await expect(picker.getByRole("grid", { name: "March 2031" })).toBeVisible();
});
