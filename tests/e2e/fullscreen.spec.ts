import { expect, test } from "@playwright/test";
import { openApp, pressKeys } from "./helpers";

test("fullscreen hides the page around the calculator and keeps history", { tag: "@critical" }, async ({ page, isMobile }) => {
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

test("fullscreen fills the screen height without scrolling, in every mode", async ({ page, isMobile }) => {
  for (const path of ["/", "/scientific-calculator", "/unit-converter", "/currency-converter", "/date-calculator"]) {
    await openApp(page, path);
    await page.getByRole("button", { name: "Fullscreen" }).click();
    const panel = page.getByRole("tabpanel");
    await expect(panel).toBeVisible();
    const viewport = page.viewportSize();
    const box = await panel.boundingBox();
    expect(box && viewport).toBeTruthy();
    if (!box || !viewport) return;
    // The panel reaches down to the bottom padding, and nothing on the page scrolls.
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    expect(viewport.height - (box.y + box.height)).toBeLessThanOrEqual(32);
    const overflow = await page.evaluate(() => {
      const stage = document.getElementById("calculator-panel")?.closest("main")?.firstElementChild;
      return [document.documentElement, document.body, stage].map((node) => (node ? node.scrollHeight - node.clientHeight : 0));
    });
    expect(Math.max(...overflow)).toBeLessThanOrEqual(0);
    // Mobile opens history from the header button; the peek bar is gone.
    if (isMobile) await expect(page.getByRole("button", { name: /^History/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Fullscreen" }).click();
  }
});

test("fullscreen keys never overlap or spill out of the panel on a short phone screen", async ({ page }) => {
  // About what iPhone Safari leaves for the page with its toolbars showing.
  await page.setViewportSize({ width: 390, height: 664 });
  for (const path of ["/", "/scientific-calculator", "/unit-converter", "/currency-converter"]) {
    await openApp(page, path);
    await page.getByRole("button", { name: "Fullscreen" }).click();
    await expect(page.getByRole("button", { name: "Fullscreen" })).toHaveAttribute("aria-pressed", "true");
    const problems = await page.evaluate(() => {
      const panel = document.getElementById("calculator-panel");
      if (!panel) return ["no panel"];
      const found: string[] = [];
      const contentBottom = panel.getBoundingClientRect().bottom - parseFloat(getComputedStyle(panel).paddingBottom);
      const buttons = [...panel.querySelectorAll("button")].filter((button) => button.offsetParent && !button.closest("[role='tablist'], [class*='categories']"));
      const boxes = buttons.map((button) => ({ name: button.getAttribute("aria-label") ?? button.textContent?.trim(), box: button.getBoundingClientRect() }));
      for (const { name, box } of boxes) if (box.bottom > contentBottom + 1) found.push(`${name} spills out`);
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i].box;
          const b = boxes[j].box;
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) found.push(`${boxes[i].name} overlaps ${boxes[j].name}`);
        }
      }
      const stage = panel.closest("main")?.firstElementChild;
      if (stage && stage.scrollHeight > stage.clientHeight) found.push("the stage scrolls");
      return found;
    });
    expect(problems, path).toEqual([]);
    await page.getByRole("button", { name: "Fullscreen" }).click();
  }
});

test("fullscreen keeps the calculator centred below 1024px", async ({ page }) => {
  await page.setViewportSize({ width: 1023, height: 744 });
  await openApp(page, "/");
  await page.getByRole("button", { name: "Fullscreen" }).click();
  const box = await page.getByRole("tabpanel").boundingBox();
  expect(box).toBeTruthy();
  if (!box) return;
  const left = box.x;
  const right = 1023 - (box.x + box.width);
  expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
});

test("fullscreen stops growing on a tall desktop screen and sits in the middle", async ({ page, isMobile }) => {
  test.skip(isMobile, "Desktop layout");
  await page.setViewportSize({ width: 1341, height: 1439 });
  await openApp(page, "/");
  await page.getByRole("button", { name: "Fullscreen" }).click();
  const box = await page.getByRole("tabpanel").boundingBox();
  expect(box).toBeTruthy();
  if (!box) return;
  // 960px layout minus its 24px padding top and bottom.
  expect(box.height).toBeLessThanOrEqual(913);
  const top = box.y;
  const bottom = 1439 - (box.y + box.height);
  expect(Math.abs(top - bottom)).toBeLessThanOrEqual(1);
});

test("fullscreen stops growing on a tall narrow screen too (tablet in portrait)", async ({ page }) => {
  await page.setViewportSize({ width: 702, height: 1438 });
  await openApp(page, "/");
  await page.getByRole("button", { name: "Fullscreen" }).click();
  const box = await page.getByRole("tabpanel").boundingBox();
  expect(box).toBeTruthy();
  if (!box) return;
  // The 960px layout sits centred, so the panel leaves a wide margin above and below it.
  expect(box.height).toBeLessThan(960);
  expect(box.y).toBeGreaterThan(200);
  expect(1438 - (box.y + box.height)).toBeGreaterThan(200);
  expect(Math.abs(box.x - (702 - (box.x + box.width)))).toBeLessThanOrEqual(1);
});

test("fullscreen keeps the result display at its fixed height instead of filling the screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "Viewports are set explicitly");
  // Desktop, tall desktop, tablet, phone, and a short phone (iPhone Safari with its toolbars) at 84px.
  const cases = [
    { width: 1440, height: 900, display: 108 },
    { width: 1440, height: 1200, display: 108 },
    { width: 768, height: 1024, display: 108 },
    { width: 375, height: 812, display: 108 },
    { width: 390, height: 664, display: 84 },
  ];
  for (const { width, height, display } of cases) {
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/scientific-calculator"]) {
      await openApp(page, path);
      await page.getByRole("button", { name: "Fullscreen" }).click();
      await expect(page.getByRole("button", { name: "Fullscreen" })).toHaveAttribute("aria-pressed", "true");
      const box = await page.getByRole("tabpanel").locator("[class*='_display']").boundingBox();
      expect(box?.height, `${path} at ${width}×${height}`).toBe(display);
      await page.getByRole("button", { name: "Fullscreen" }).click();
    }
  }
});
