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

test("Backspace is one wide key right above C, in Standard and Scientific", async ({ page, isMobile }) => {
  for (const path of ["/", "/scientific-calculator"]) {
    await openApp(page, path);
    const panel = page.getByRole("tabpanel");
    const backspace = panel.getByRole("button", { name: "Backspace", exact: true });
    await expect(backspace).toBeDisabled();

    const [backspaceBox, clearBox, divideBox] = await Promise.all([
      backspace.boundingBox(),
      panel.getByRole("button", { name: "C", exact: true }).boundingBox(),
      panel.getByRole("button", { name: "÷", exact: true }).boundingBox(),
    ]);
    expect(backspaceBox && clearBox && divideBox).toBeTruthy();
    if (!backspaceBox || !clearBox || !divideBox) return;
    // Spans C … ÷ and sits on the row right above them.
    expect(Math.abs(backspaceBox.x - clearBox.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(backspaceBox.x + backspaceBox.width - (divideBox.x + divideBox.width))).toBeLessThanOrEqual(1);
    expect(backspaceBox.y).toBeLessThan(clearBox.y);
    expect(clearBox.y - (backspaceBox.y + backspaceBox.height)).toBeLessThanOrEqual(12);
  }

  await pressKeys(page, ["1", "2", "Backspace", "3", "="]);
  const history = await openHistory(page, isMobile);
  await expect(history.getByRole("button", { name: "Reuse this result" }).first()).toHaveText("13");
});

test("the Backspace key on the keyboard still deletes", async ({ page, isMobile }) => {
  test.skip(isMobile, "Physical keyboard input");
  await openApp(page, "/");
  await page.keyboard.type("45");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("6");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "History" }).getByRole("button", { name: "Reuse this result" })).toHaveText("46");
});
