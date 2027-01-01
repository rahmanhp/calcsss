# Testing — Calcsss

| Layer | Tool | Command | What it covers |
|---|---|---|---|
| Lint | ESLint | `npm run lint` | Next.js and React rules |
| Types | TypeScript | `npm run typecheck` | Whole project |
| Unit | Vitest | `npm test` | Calculation logic, storage, conversions, dates, components in jsdom |
| End-to-end | Playwright | `npm run test:e2e` | Routes, user flows, layout at 5 widths, accessibility (axe), desktop + mobile |
| Manual | Browser | — | Motion, visual fidelity, touch feel (checklist below) |

End-to-end tests run in GitHub Actions: a push to `dev` runs the tests tagged `@critical`, a push to `staging` runs the
whole suite, and `main` is updated only after that run passed and Rahman reviewed `staging` (see DEVELOPMENT.md → Before pushing).

## Unit tests (Vitest)

| Category | File |
|---|---|
| Calculation & button logic (pure token editing) | `src/app/_utils/__tests__/calculatorInput.test.ts` |
| Expression evaluation | `src/app/_utils/__tests__/calculatorEngine.test.ts` |
| Responsive breakpoint state | `src/app/_hooks/__tests__/useIsNarrowViewport.test.ts` |
| Memory (MC/MR/MS/M+/M−), Ans, Deg/Rad, INV mode | `src/app/_patterns/calculator/__tests__/Calculator.test.tsx` |
| Pointer Events pressed-state (shared hook) | `src/app/_hooks/__tests__/usePressableState.test.ts` |
| History entry reuse + per-entry pressed state (`HistoryEntryRow`), close button visibility | `src/app/_components/panel/__tests__/PanelHistory.test.tsx` |
| History bottom sheet open/close (render prop, Escape, backdrop, scroll lock) | `src/app/_components/sheet/__tests__/BottomSheet.test.tsx` |
| Tooltip trigger (hover/focus only, no tap) | `src/app/_components/tooltip/__tests__/TooltipTrigger.test.tsx` |
| History storage: pin, trim (pinned kept), search, filters, day labels | `src/app/_utils/__tests__/calculatorHistory.test.ts` |
| Mode list, routes, `Alt` shortcuts | `src/app/_utils/__tests__/modes.test.ts` |
| Unit conversion (8 categories, temperature offsets) | `src/app/_utils/__tests__/unitConversion.test.ts` |
| Converter keypad input (digits, `00`, `.`, `±`, backspace, digit cap) | `src/app/_utils/__tests__/numberInput.test.ts` |
| Currency: rate cache freshness, Frankfurter fetch, cross rates | `src/app/_utils/__tests__/currency.test.ts` |
| Crypto: Coinbase parsing, 5-minute cache, coin ↔ fiat rates, 8 decimals | `src/app/_utils/__tests__/crypto.test.ts` |
| Languages: locale paths, `format`/`plural`, every locale has the same message keys, placeholders and guide structure, `hreflang` | `src/app/_i18n/__tests__/i18n.test.ts` |
| Date difference / add & subtract (month-end clamping), calendar weeks | `src/app/_utils/__tests__/dateCalculation.test.ts` |
| Date picker: Monday-first grid, keyboard navigation, month and year lists, popover close and focus return | `src/app/_components/date-picker/__tests__/DatePicker.test.tsx` |
| Release badge date, "Released N days ago", changelog categories | `src/app/_utils/__tests__/changelog.test.ts` |

Run:

```bash
npm test
npm run test:watch
```

Scripts and small helpers: version bump (`prebump`), release guard, staging gate, GitHub Releases, broken links in docs and the
commit attribution rule in `scripts/__tests__/`; names of text keys in `src/app/_utils/__tests__/keyName.test.ts`.

## End-to-end tests (Playwright) — `tests/e2e`

Run against the production build in two projects: **desktop** (Chrome, 1440×900) and **mobile** (Pixel 7).
The clock is fixed to 2 Dec 2026 and Frankfurter and Coinbase are mocked (`tests/e2e/helpers.ts`), so results never depend
on the day or the network.

| File | What it covers |
|---|---|
| `pages.spec.ts` | Every route opens its mode with a title, one H1, canonical link and JSON-LD, no page errors; mode rail and `Alt+N` change the route; robots, sitemap, manifest; real 404 |
| `calculator.spec.ts` | Keypad and keyboard input; history saved, kept after reload, searched, pinned, filtered and cleared; mobile history sheet (reuse closes it, Escape); a long result shrinks to one line without growing the display; `=` frame by frame (paused clock): the expression starts at its old size, the result fades in, display height and keys never move; Backspace on a result frame by frame (result out first, expression back down, also mid-`=`) |
| `converters.spec.ts` | Unit conversion as you type, swap, negative temperatures; currency with cached rates and "Rates as of" date; Crypto chip with coin prices |
| `date-picker.spec.ts` | Picking a date (popover on desktop, sheet on mobile), focus return, keyboard navigation, month and year lists, Today |
| `layout.spec.ts` | At 1440, 1024, 900, 768 and 375px on every route in every language: no horizontal scroll, history panel vs. sheet, rail orientation; the navbar stays at the top while the page scrolls |
| `i18n.spec.ts` | A translated page's `lang`, title, H1, canonical and `hreflang`; `/en` redirect; calculator and German dates under `/de`; language menu (desktop) and NavMenu list (mobile) keep the mode; translated 404; sitemap alternates |
| `a11y.spec.ts` | axe WCAG 2.1 A/AA on every route in every language, on the 404 page, and with the date picker and history sheet open |

`a11y.spec.ts` keeps a short `KNOWN_ISSUES` list of violations waiting for a design decision. Anything else
fails the test; remove an entry once it is fixed.

`@critical` marks what must never break: every route, the mode rail, keypad and keyboard input, history, conversions,
currency and crypto, picking a date, switching language, fullscreen. Tag a new test only when it guards a main flow
(`test("…", { tag: "@critical" }, …)`) and keep the set small, since it runs on every push to `dev`.

Run (build first):

```bash
npm run build
npm run test:e2e
npm run test:e2e:critical               # only the tests tagged @critical
npx playwright test --project=mobile      # one project
npx playwright test date-picker --headed  # one file, with a visible browser
```

## Manual

### 1. Calculation (cross-check against unit tests)
All button behavior is already covered by the unit tests above. This manual check is only a sanity check on the rendered output (not re-deriving the logic):
- [ ] Standard mode: basic operations (+, −, ×, ÷), C, CE (Delete key), Backspace (first key of `⌫ C % ÷`, same size as C, disabled when empty, plus the Backspace key), %, ±
- [ ] Smart `( )` key (start of the memory row): opens a bracket, closes it once there is something to close; `(` / `)` keys still work
- [ ] Scientific mode: x², x^y, n!, √, 1/x, EXP (x³ is gone)
- [ ] Memory: MS stores a value → MR recalls it → MC clears it (MR/MC disabled while memory is empty)
- [ ] Ans appears after `=`, can be reused in a new expression
- [ ] Deg/Rad: `sin(90)` in Deg = `1`, gives a different result after switching to Rad
- [ ] INV: button labels change (`sin`→`sin⁻¹`, etc.), inverse function is applied on evaluation
- [ ] Long result (2.2.0): `99999999 × 99999999 =` stays on one line and the keys don't move at 1440/1024/900/768/375 and in fullscreen; very long values switch to scientific notation; after `=` the expression moves up and shrinks, then the result rises in, on a phone too; off with reduced motion; typing right after `=` leaves nothing half-faded; Backspace on a result: the result sinks out, then the expression comes back down to edit, with no overlap; C, a new digit or an operator after a result: the result sinks out the same way
- [ ] Sticky navbar (2.2.0): stays at the top while scrolling with the page blurred behind it; the border shows only after scrolling; the hamburger menu still opens under it
- [ ] Live preview (2.0.0): `LIVE ≈ value` appears only for a valid expression, disappears after `=`, and is never saved to history
- [ ] Convert: each category converts both ways, swap exchanges units and values, Temperature handles negatives
- [ ] Currency: Frankfurter rates load at most once a day, the hint shows the API rate date ("Rates as of …"), offline falls back to saved rates labelled with their date
- [ ] Crypto (2.2.0, on the Vercel preview — Coinbase is blocked in the sandbox): Fiat | Crypto chips switch lists; BTC → USD shows a live price; swap works; the choice is remembered after reload; offline uses the last prices
- [ ] Date — Difference: `1 Jan 2026 → 2 Dec 2026` = 11 months, 1 day (335 days); "Today" fills the current date
- [ ] Date — Add / Subtract: `2 Dec 2026 + 90 days` = Tue, 2 Mar 2027; month-end dates clamp correctly (31 Jan + 1 month = 28 Feb)
- [ ] Date picker: popover under the field at 1440/1024, bottom sheet at 900/768/375 with day cells spread evenly; weeks start on Monday; month title → month list → year list (12 years, previous/next page) → back to days; Today pill; arrows, PageUp/PageDown, Home/End, Enter and Escape (focus returns to the field); a click outside closes the popover
- [ ] Icons (2.1.0): Stroke at rest and disabled; Solid on hover (mouse), while pressed, and when selected/on/open (selected mode, pinned entry, INV, open menu, fullscreen on); the search field and empty state stay Stroke; a pinned history entry shows a brand-colored pin
- [ ] Icon sizes (2.1.0): icons read clearly at every width; on a touch device every icon control is easy to hit (44×44px tap area)
- [ ] Fullscreen (2.1.0): the panel-header button and `F` turn it on; navbar, guide and footer disappear; the calculator fills the screen height in every mode with no page scroll (the display keeps its fixed height, keys grow); rail, calculator and history are screen height from 1024px up; at every width the layout is at most 960px tall and centred on taller screens (desktop, tablet in portrait), phones keep the full height; the calculator stays centred at 1023px and below; below 1024px the history peek bar is gone and history opens from the header button as a bottom sheet; on iPhone (Safari with toolbars) every mode fits without overlapping keys and nothing sits under the notch or home bar; the same button, `F` or `Esc` leaves it and `Esc` does not clear the expression; on iPhone Safari it works without the browser's fullscreen

### 1b. Navigation & chrome (2.0.0)
- [ ] Mode rail: click, arrow keys and `Alt+1`…`Alt+5` switch modes; the URL changes to the mode's page without a reload; the panel header shows the selected mode name; opening a mode URL directly (and reloading) lands on that mode
- [ ] Release badge shows `vX.Y.Z • D Mon YYYY` from `package.json` / `CHANGELOG.md`; tooltip says "Released today / yesterday / N days ago" on hover and keyboard focus only
- [ ] Release badge and Changelog link open the changelog dialog; Escape, X and backdrop close it
- [ ] Feedback opens GitHub Discussions in a new tab; no navbar search, no theme toggle anywhere
- [ ] ≤768px: hamburger opens a menu panel covering the page under the navbar (large Changelog, Feedback and Support links), the page behind can't scroll, icon turns into X, closes via X / Escape / choosing an item, focus returns to the button; >768px shows the links inline; footer has no links
- [ ] `Alt N` next to the mode title and `/` in History search show at every width with a keyboard, and hide on touch-only devices; a Mac shows `⌥ N`
- [ ] Rail (vertical and horizontal) marks the selected mode with its tinted background and solid icon only, no orange bar
- [ ] History search (`/` focuses it, Escape clears it), filters All / Pinned / Today, Today / Yesterday day labels, pin survives the 25-entry trim, empty state and "No matches" state
- [ ] Unknown URL (e.g. `/nope`) shows the 404 page with links to all five tools

### 1c. Languages (2.2.0)
- [ ] Globe button (`EN`) opens the menu of ten languages written in their own script; picking one keeps the mode (`/currency-converter` → `/ja/currency-converter`); Escape closes it and focus returns; on ≤768px the list sits in the hamburger menu
- [ ] Every language at 1440, 1024, 900, 768 and 375: no text cut off or overlapping (long German/Russian labels, the date fields, the segmented control), Chinese/Japanese/Hindi glyphs render in a proper font
- [ ] Interface, guide, FAQ, page title and 404 are translated; numbers stay `1,234.5`; dates and "N minutes ago" follow the language; the changelog shows the English-only note
- [ ] `/en` and `/en/date-calculator` redirect to the unprefixed URL; no redirect based on the browser language

### 1c. SEO (2.0.0)
- [ ] View source of each mode page: own `<title>`, description, canonical, one `<h1>`, two `application/ld+json` scripts
- [ ] The guide (steps, tables, FAQ, links to other tools) is in the server HTML, not only after JavaScript runs
- [ ] `/sitemap.xml` lists all five pages; `/robots.txt` points to it
- [ ] Google Rich Results Test passes for the FAQ and breadcrumbs

### 2. Animation (visual check, browser)
Reference duration: `MOTION_DURATION = 0.05s` (see `DisplayCalculator.tsx` / `PanelHistory.tsx`).
- [ ] Typing a new digit → token enters smoothly (fade + slide), no flash/jump
- [ ] Deleting a digit (Backspace/CE/C) → exits smoothly, remaining tokens don't shift oddly
- [ ] Switching between any of the 5 modes → panel content transition is smooth, the selected rail item changes without jumping
- [ ] Opening/closing the History bottom sheet (<1024px) → slides up/down, backdrop fades, no lag
- [ ] Starting a new expression after a result (digit, Ans, MR, reusing history) → the previous result leaves the display, nothing stays overlapped
- [ ] History overflow (>25 entries) → old entries get trimmed without visual glitches (Flip)
- [ ] Reusing an expression/result from History → highlight animation fires once, not doubled
- [ ] Resizing the viewport while an animation is running → doesn't break/freeze

### 3. Visual / design fidelity
Compare the browser render against the Figma design file **Calcsss**, per breakpoint:
- [ ] 1440px
- [ ] 1024px
- [ ] 900px (tablet layout between 769 and 1023px: horizontal rail, history peek + sheet, navbar links inline)
- [ ] 768px
- [ ] 375px
- [ ] Colors, spacing, border-radius, typography match design tokens (dark only since 2.0.0)
- [ ] Icons are Lite Icons and match "Foundations / Iconography" on the Figma "Foundations" page

### 4. Touch behavior
Physical device or DevTools device emulation:
- [ ] Tapping calculator buttons is responsive, no delay/ghost click
- [ ] Press-and-hold doesn't get stuck in the `pressed` state (Pointer Events)
- [ ] Dragging the History bottom sheet down past ~96px closes it; a shorter drag snaps back
- [ ] The Backspace key, the `( )` / memory keys and small icon buttons (copy, pin, date picker arrows, steppers) are easy to tap without hitting a neighbour

### 5. Responsive visual
No-overflow and the history layout per width are covered by `layout.spec.ts`; this list is for what the e2e suite cannot feel.
Manually resize the browser window / use a real device:
- [ ] `Link`, navbar menu items, mode rail buttons, converter keypad, and History `entryExpression`/`result` rows never stay stuck in pressed state after tap-and-drag-away
- [ ] Tooltip on `entryExpression`/`result` and other `TooltipTrigger` usages doesn't pop up on tap (only on hover or keyboard Tab focus)
- [ ] History `entryExpression`/`result` background feedback (`[data-pressed="true"]`) releases correctly, no stuck highlight after tap
