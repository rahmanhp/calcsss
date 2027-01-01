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

test("calculates with the keypad and saves the result to history", { tag: "@critical" }, async ({ page, isMobile }) => {
  await openApp(page, "/");
  await pressKeys(page, ["1", "2", "+", "3", "×", "2", "="]);

  const history = await openHistory(page, isMobile);
  await expect(history.getByRole("button", { name: "Reuse this expression" })).toHaveText("12+3×2");
  await expect(history.getByRole("button", { name: "Reuse this result" })).toHaveText("18");
});

test("calculates with the keyboard", { tag: "@critical" }, async ({ page, isMobile }) => {
  test.skip(isMobile, "Physical keyboard input");
  await openApp(page, "/");
  await page.keyboard.type("(2+3)*4");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "History" }).getByRole("button", { name: "Reuse this result" })).toHaveText("20");
});

test("history keeps entries after a reload, and can be searched, pinned and cleared", { tag: "@critical" }, async ({ page, isMobile }) => {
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

test("reusing a history entry on mobile closes the sheet", { tag: "@critical" }, async ({ page, isMobile }) => {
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

test("Backspace sits next to C and ( ) next to the memory keys, in Standard and Scientific", async ({ page, isMobile }) => {
  for (const path of ["/", "/scientific-calculator"]) {
    await openApp(page, path);
    const panel = page.getByRole("tabpanel");
    const backspace = panel.getByRole("button", { name: "Backspace", exact: true });
    await expect(backspace).toBeDisabled();

    const [backspaceBox, clearBox, brackets, memoryClear] = await Promise.all([
      backspace.boundingBox(),
      panel.getByRole("button", { name: "C", exact: true }).boundingBox(),
      panel.getByRole("button", { name: "Parentheses" }).boundingBox(),
      panel.getByRole("button", { name: "MC, Memory clear" }).boundingBox(),
    ]);
    expect(backspaceBox && clearBox && brackets && memoryClear).toBeTruthy();
    if (!backspaceBox || !clearBox || !brackets || !memoryClear) return;
    // ⌫ C % ÷: same row and the same size as C.
    expect(Math.abs(backspaceBox.y - clearBox.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(backspaceBox.height - clearBox.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(backspaceBox.width - clearBox.width)).toBeLessThanOrEqual(1);
    expect(backspaceBox.x).toBeLessThan(clearBox.x);
    // ( ) MC MR M+ M− MS.
    expect(Math.abs(brackets.y - memoryClear.y)).toBeLessThanOrEqual(1);
    expect(brackets.x).toBeLessThan(memoryClear.x);
  }

  await pressKeys(page, ["Parentheses", "1", "2", "Backspace", "3", "Parentheses", "="]);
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

test("a long result shrinks to one line without growing the display", async ({ page }) => {
  // No fixed clock here: GSAP's ticker reads the clock, and the row animation has to finish.
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto("/");
  await page.getByRole("tablist", { name: "Calculator modes" }).waitFor();
  const panel = page.getByRole("tabpanel", { name: "Standard" });
  // The keys stay where they are inside the panel (clicking may scroll the page): the display does not grow.
  const equals = panel.getByRole("button", { name: "=", exact: true });
  const keysOffset = () =>
    equals.evaluate((node) => node.getBoundingClientRect().y - node.closest("[role='tabpanel']")!.getBoundingClientRect().y);
  await pressKeys(page, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "×", "9", "8", "7", "6", "5", "4", "3", "2", "1"]);
  const keysTop = await keysOffset();
  await equals.click();
  const result = panel.locator("[aria-live='polite']");
  await expect(result).toBeVisible();
  const fit = await result.evaluate((node) => ({
    overflow: node.scrollWidth - node.clientWidth,
    lineHeight: parseFloat(getComputedStyle(node).lineHeight),
    height: node.getBoundingClientRect().height,
    opacity: getComputedStyle(node).opacity,
  }));
  expect(fit.overflow).toBeLessThanOrEqual(0);
  expect(fit.height).toBeLessThanOrEqual(fit.lineHeight);
  expect(await keysOffset()).toBe(keysTop);
  // The full value is still there for screen readers and in history.
  await expect(result).toContainText(/121,932,631,112,635,2\d\d/);
  await expect.poll(() => result.evaluate((node) => getComputedStyle(node).opacity)).toBe("1");
});

test("= moves the expression up and brings the result in without moving the keys", async ({ page }) => {
  // A paused clock steps GSAP one frame at a time (openApp's fixed clock would freeze it).
  await page.clock.install();
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto("/");
  await page.getByRole("tablist", { name: "Calculator modes" }).waitFor();
  const panel = page.getByRole("tabpanel", { name: "Standard" });
  for (const key of ["1", "2", "+", "8"]) {
    await panel.getByRole("button", { name: key, exact: true }).click();
    await page.clock.runFor(300);
  }
  const equals = panel.getByRole("button", { name: "=", exact: true });
  await equals.hover();
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  const frame = () =>
    page.evaluate(() => {
      const row = document.querySelector<HTMLElement>("[class*='rowWrapper']")!;
      const result = document.querySelector<HTMLElement>("[aria-live='polite']");
      const display = row.parentElement!;
      const keys = document.querySelector("[role='tabpanel'] [class*='grid']")!;
      return {
        scale: new DOMMatrix(getComputedStyle(row).transform).a,
        resultOpacity: result ? Number(getComputedStyle(result).opacity) : 1,
        displayHeight: display.getBoundingClientRect().height,
        keysOffset: keys.getBoundingClientRect().y - display.getBoundingClientRect().y,
      };
    });
  await equals.click();

  const frames: Awaited<ReturnType<typeof frame>>[] = [];
  for (let i = 0; i < 30; i++) {
    frames.push(await frame());
    await page.clock.runFor(16);
  }
  const [first, last] = [frames[0], frames[frames.length - 1]];
  // Starts where the expression was (larger), ends at rest; the result fades in after it.
  expect(first.scale).toBeGreaterThan(1.4);
  expect(first.resultOpacity).toBe(0);
  expect(last).toMatchObject({ scale: 1, resultOpacity: 1 });
  // Every frame: the display keeps its height and the keys stay put.
  for (const step of frames) {
    expect(step.displayHeight).toBe(first.displayHeight);
    expect(step.keysOffset).toBe(first.keysOffset);
  }
  // The expression only shrinks and the result only brightens: no jumps back.
  for (let i = 1; i < frames.length; i++) {
    expect(frames[i].scale).toBeLessThanOrEqual(frames[i - 1].scale);
    expect(frames[i].resultOpacity).toBeGreaterThanOrEqual(frames[i - 1].resultOpacity);
  }
});

test("Backspace on a result plays = backwards: the result sinks out, then the expression comes back down", async ({ page }) => {
  await page.clock.install();
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto("/");
  await page.getByRole("tablist", { name: "Calculator modes" }).waitFor();
  const panel = page.getByRole("tabpanel", { name: "Standard" });
  for (const key of ["1", "2", "+", "8", "="]) {
    await panel.getByRole("button", { name: key, exact: true }).click();
    await page.clock.runFor(500);
  }
  const backspace = panel.getByRole("button", { name: "Backspace" });
  await backspace.hover();
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  const frame = () =>
    page.evaluate(() => {
      const row = document.querySelector<HTMLElement>("[class*='rowWrapper']")!;
      const result = document.querySelector<HTMLElement>("[aria-live='polite']");
      const display = row.parentElement!;
      const keys = document.querySelector("[role='tabpanel'] [class*='grid']")!;
      return {
        scale: new DOMMatrix(getComputedStyle(row).transform).a,
        resultOpacity: result ? Number(getComputedStyle(result).opacity) : 0,
        displayHeight: display.getBoundingClientRect().height,
        keysOffset: keys.getBoundingClientRect().y - display.getBoundingClientRect().y,
      };
    });
  await backspace.click();

  const frames: Awaited<ReturnType<typeof frame>>[] = [];
  for (let i = 0; i < 25; i++) {
    frames.push(await frame());
    await page.clock.runFor(16);
  }
  // Starts on the small history line, ends at rest on the active line; the result is gone.
  expect(frames[0].scale).toBeLessThan(0.7);
  expect(frames[frames.length - 1]).toMatchObject({ scale: 1, resultOpacity: 0 });
  for (let i = 1; i < frames.length; i++) {
    expect(frames[i].displayHeight).toBe(frames[0].displayHeight);
    expect(frames[i].keysOffset).toBe(frames[0].keysOffset);
    expect(frames[i].scale).toBeGreaterThanOrEqual(frames[i - 1].scale);
    expect(frames[i].resultOpacity).toBeLessThanOrEqual(frames[i - 1].resultOpacity);
  }
  // The expression only starts growing once the result is nearly gone, so the two never sit on top of each other.
  const firstMove = frames.findIndex((step) => step.scale > frames[0].scale + 0.01);
  expect(frames[firstMove].resultOpacity).toBeLessThan(0.15);
  await expect(panel.locator("[class*='rowWrapper']")).toHaveText("12+8");

  // Backspace in the middle of `=` still lands cleanly on the active line.
  await panel.getByRole("button", { name: "=", exact: true }).click();
  await page.clock.runFor(48);
  await backspace.click();
  await page.clock.runFor(600);
  const settled = await frame();
  expect(settled).toMatchObject({ scale: 1, resultOpacity: 0, displayHeight: frames[0].displayHeight });
});
