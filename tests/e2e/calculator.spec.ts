import { expect, test } from "@playwright/test";
import { openApp, pressKeys } from "./helpers";

/** History is a side panel on desktop and a bottom sheet on mobile. */
async function openHistory(page: import("@playwright/test").Page, isMobile: boolean) {
  if (!isMobile) return page.getByRole("region", { name: "History" });
  await page.getByRole("button", { name: "Open history" }).click();
  const sheet = page.getByRole("dialog", { name: "History" });
  await expect(sheet).toBeVisible();
  return sheet;
}

test("calculates with the keypad and saves the result to history", async ({ page, isMobile }) => {
  await openApp(page, "/");
  await pressKeys(page, ["1", "2", "+", "3", "×", "2", "="]);

  const history = await openHistory(page, isMobile);
  await expect(history.getByRole("button", { name: "Reuse this expression" })).toHaveText("12+3×2");
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveText("18");
});

test("calculates with the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "Physical keyboard input");
  await openApp(page, "/");
  await page.keyboard.type("(2+3)*4");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "History" }).getByRole("button", { name: "Reuse this result" })).toHaveText("20");
});

test("history keeps entries after a reload, and can be searched, pinned and cleared", async ({ page, isMobile }) => {
  await openApp(page, "/");
  await pressKeys(page, ["7", "×", "6", "="]);
  await pressKeys(page, ["9", "−", "4", "="]);
  await page.reload();
  await page.getByRole("tablist", { name: "Calculator modes" }).waitFor();

  const history = await openHistory(page, isMobile);
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveCount(2);

  await history.getByRole("searchbox", { name: "Search history" }).fill("42");
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveText(["42"]);
  await history.getByRole("searchbox", { name: "Search history" }).fill("");

  const entry = history.getByRole("listitem").filter({ hasText: "7×6" });
  await entry.getByRole("button", { name: "Pin" }).click();
  await history.getByRole("button", { name: "Pinned", exact: true }).click();
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveText(["42"]);
  await history.getByRole("button", { name: "All", exact: true }).click();

  await history.getByRole("button", { name: "Clear history" }).click();
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveCount(0);
});

test("reusing a history entry on mobile closes the sheet", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The history sheet only exists below 1024px");
  await openApp(page, "/");
  await pressKeys(page, ["5", "+", "5", "="]);
  const sheet = await openHistory(page, true);
  await sheet.getByRole("button", { name: "Reuse this result" }).click();
  await expect(page.getByRole("dialog", { name: "History" })).toBeHidden();
});

test("the history sheet closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The history sheet only exists below 1024px");
  await openApp(page, "/");
  await openHistory(page, true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "History" })).toBeHidden();
});
