import { expect, test } from "@playwright/test";
import { ROUTES, openApp } from "./helpers";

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
});
