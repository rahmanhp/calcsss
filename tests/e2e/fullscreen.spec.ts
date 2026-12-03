import { expect, test } from "@playwright/test";
import { openApp, pressKeys } from "./helpers";

test("fullscreen hides the page around the calculator and keeps history", async ({ page, isMobile }) => {
  await openApp(page, "/");
  const toggle = page.getByRole("button", { name: "Fullscreen" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("banner")).toHaveCount(0);
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();

  // History: side panel from 1024px up, bottom sheet below.
  await pressKeys(page, ["8", "+", "1", "="]);
  if (isMobile) {
    await page.getByRole("button", { name: "Open history" }).click();
    const sheet = page.getByRole("dialog", { name: "History" });
    await expect(sheet.getByRole("button", { name: "Reuse this result" })).toHaveText("9");
    await sheet.getByRole("button", { name: "Close history" }).click();
    await expect(sheet).toHaveCount(0);
  } else {
    await expect(page.getByRole("region", { name: "History" }).getByRole("button", { name: "Reuse this result" })).toHaveText("9");
  }

  // Closing the sheet leaves fullscreen on; the same button turns it off.
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("F toggles fullscreen and Esc leaves it without clearing", async ({ page, isMobile }) => {
  test.skip(isMobile, "Physical keyboard input");
  await openApp(page, "/");
  const toggle = page.getByRole("button", { name: "Fullscreen" });

  await page.keyboard.type("12");
  await page.keyboard.press("f");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");

  // Esc left fullscreen only: the expression is still there.
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "History" }).getByRole("button", { name: "Reuse this result" })).toHaveText("12");

  // Either case, so Caps Lock doesn't matter.
  await page.keyboard.press("F");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("f");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});

test("fullscreen scales the calculator to fit the screen on desktop", async ({ page, isMobile }) => {
  test.skip(isMobile, "Mobile keeps its size and scrolls");
  for (const path of ["/", "/scientific-calculator"]) {
    await openApp(page, path);
    await page.getByRole("button", { name: "Fullscreen" }).click();
    const panel = page.getByRole("tabpanel");
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    await page.getByRole("button", { name: "Fullscreen" }).click();
  }
});
