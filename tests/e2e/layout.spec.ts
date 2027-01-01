import { expect, test } from "@playwright/test";
import { ROUTES, TRANSLATED_ROUTES, openApp } from "./helpers";
import { LOCALES } from "../../src/app/_i18n/config";
import { FEEDBACK_URL } from "../../src/app/_utils/site";

// Desktop, laptop, the tablet range, tablet and mobile (see CLAUDE.md).
const WIDTHS = [1440, 1024, 900, 768, 375];

test.describe("layout", () => {
  test.skip(({ isMobile }) => isMobile, "Widths are set explicitly; one project is enough");

  for (const width of WIDTHS) {
    test(`no horizontal scroll and the right history layout at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const { path } of ROUTES) {
        await openApp(page, path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} overflows by ${overflow}px`).toBeLessThanOrEqual(0);

        const isNarrow = width < 1024;
        await expect(page.getByRole("region", { name: "History" })).toHaveCount(isNarrow ? 0 : 1);
        await expect(page.getByRole("button", { name: "Open history" })).toHaveCount(isNarrow ? 1 : 0);
        await expect(page.getByRole("tablist", { name: "Calculator modes" })).toHaveAttribute(
          "aria-orientation",
          isNarrow ? "horizontal" : "vertical"
        );
      }
    });
  }

  for (const locale of LOCALES.filter((code) => code !== "en")) {
    test(`no horizontal scroll at any width in ${locale}`, async ({ page }) => {
      for (const { path, rail } of TRANSLATED_ROUTES.filter((route) => route.path.split("/")[1] === locale)) {
        await openApp(page, path, rail);
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          // The layout switches with the width: wait until the rail has turned before measuring.
          await expect(page.getByRole("tablist", { name: rail })).toHaveAttribute(
            "aria-orientation",
            width < 1024 ? "horizontal" : "vertical"
          );
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow, `${path} overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(0);
        }
      }
    });
  }

  for (const width of [1440, 1024]) {
    test(`the rail and history match the calculator panel's height in every mode at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const { path } of ROUTES) {
        await openApp(page, path);
        const heights = await page.evaluate(() => {
          const height = (element: Element | null) => Math.round(element?.getBoundingClientRect().height ?? -1);
          return {
            panel: height(document.getElementById("calculator-panel")),
            rail: height(document.querySelector("[role='tablist']")),
            history: height(document.querySelector("section[aria-labelledby='history-title']")),
          };
        });
        expect(heights.rail, `${path} rail`).toBe(heights.panel);
        expect(heights.history, `${path} history`).toBe(heights.panel);
      }
    });
  }

  for (const width of WIDTHS) {
    test(`the result display keeps one fixed height at ${width}px`, async ({ page }) => {
      for (const height of [700, 900, 1200]) {
        await page.setViewportSize({ width, height });
        for (const path of ["/", "/scientific-calculator"]) {
          await openApp(page, path);
          const display = page.getByRole("tabpanel").locator("[class*='_display']");
          await expect(display).toHaveCount(1);
          const box = await display.boundingBox();
          expect(box?.height, `${path} at ${width}×${height}`).toBe(108);
        }
      }
    });
  }
});

test("icon buttons have at least a 44×44 tap area on touch screens", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Touch only");
  for (const path of ["/", "/scientific-calculator", "/unit-converter", "/date-calculator"]) {
    await openApp(page, path);
    await page.getByRole("tabpanel").getByRole("button").first().waitFor();
    const tooSmall = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("button, [data-icon-host]")]
        .filter((element) => element.querySelector(":scope > [data-icon]") && element.offsetParent !== null)
        .map((element) => {
          const after = getComputedStyle(element, "::after");
          const hasHitArea = after.content !== "none" && after.position === "absolute";
          const width = Math.max(element.offsetWidth, hasHitArea ? parseFloat(after.width) : 0);
          const height = Math.max(element.offsetHeight, hasHitArea ? parseFloat(after.height) : 0);
          return { name: element.getAttribute("aria-label") ?? element.className, width, height };
        })
        .filter(({ width, height }) => width < 44 || height < 44)
    );
    expect(tooSmall, `${path}: ${JSON.stringify(tooSmall)}`).toEqual([]);
  }
});

test("the mobile menu covers the page, locks scrolling and closes", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The menu only exists at 768px and below");
  await openApp(page, "/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Site" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("link", { name: "Feedback" })).toHaveAttribute("href", FEEDBACK_URL);
  await expect(menu.getByRole("link", { name: "Support" })).toBeVisible();

  // The panel runs from under the navbar to the bottom of the screen, and the page can't scroll.
  const viewport = page.viewportSize();
  const box = await menu.boundingBox();
  expect(box && viewport).toBeTruthy();
  if (!box || !viewport) return;
  expect(Math.round(box.y + box.height)).toBe(viewport.height);
  await page.mouse.wheel(0, 600);
  expect(await page.evaluate(() => document.body.scrollTop + document.documentElement.scrollTop)).toBe(0);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).not.toBe("hidden");

  // Choosing an item closes it too.
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("button", { name: "Changelog" }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Changelog" })).toBeVisible();
});

test("the mobile menu keeps typing away from the calculator and closes when the screen gets wider", async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await openApp(page, "/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Site" });
  await expect(menu).toBeVisible();

  // Typing behind the menu would change the calculator unseen.
  await page.keyboard.type("12");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Backspace", exact: true })).toBeDisabled();

  // Past 768px the menu is gone, so it must not leave the page locked.
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).overflowY)).not.toBe("hidden");
  await page.setViewportSize({ width: 600, height: 800 });
  await expect(menu).toBeHidden();
});

test("the navbar links to GitHub Discussions and fits on one line in every language", async ({ page }) => {
  // 769px is the narrowest width with inline links; Russian has the longest labels.
  await page.setViewportSize({ width: 769, height: 900 });
  const pages = { "/": "Calculator modes", "/ru": "Режимы калькулятора", "/es": "Modos de la calculadora", "/ja": "電卓モード" };
  for (const [path, railName] of Object.entries(pages)) {
    await openApp(page, path, railName);
    const header = page.getByRole("banner");
    await expect(header.locator(`a[href="${FEEDBACK_URL}"]:visible`)).toBeVisible();
    const heights = await header.locator("nav:visible > a, nav:visible > button").evaluateAll((links) => links.map((link) => link.clientHeight));
    expect(Math.max(...heights), path).toBeLessThanOrEqual(20);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(769);
  }
});

test("the navbar stays at the top while the page scrolls", async ({ page }) => {
  await openApp(page, "/scientific-calculator");
  const navbar = page.locator("header").first();
  await expect(navbar).toHaveAttribute("data-scrolled", "false");

  await page.mouse.move(100, 400);
  await page.mouse.wheel(0, 2500);
  await expect(navbar).toHaveAttribute("data-scrolled", "true");
  await expect.poll(async () => (await navbar.boundingBox())!.y).toBe(0);
  await expect(page.getByRole("heading", { level: 1 })).not.toBeInViewport();
});
