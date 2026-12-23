# Project Requirements Document — Calcsss

## 1. Overview

Calcsss is a web-based calculator built as a personal playground project to sharpen coding and design skills. This project is not intended to be groundbreaking — since similar apps already exist — but is built with close attention to interaction and motion design detail.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | CSS Modules with a global token system (foundations from Lite Design System) |
| Animation | GSAP |
| Theming | Dark mode only (since 2.0.0) |
| Icons | Lite Icons (`@liteds/icons-react`) |
| Storage | Browser LocalStorage (no backend) |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel |
| Design | Figma |
| License | Calcsss License: free for personal and commercial use, not for sale ([LICENSE](LICENSE)) |

## 3. Scope

Since 2.0.0 Calcsss has five modes, switched from the mode rail:

- **Standard** — basic operations (add, subtract, multiply, divide, percentage, etc.)
- **Scientific** — advanced operations (sin, cos, tan, log, ln, √, x², xʸ, π, e, etc.)
- **Convert** — unit conversion by category (Length, Weight, Temperature, Area, Volume, Speed, Data, Time)
- **Currency** — currency conversion with daily reference rates, plus crypto prices (2.2.0)
- **Date** — difference between two dates, and adding/subtracting years, months and days to a date

Core logic (parser/evaluator) is shared between Standard and Scientific; Scientific adds operations on top of the same core. Convert, Currency and Date have their own pure utilities (unit table, rate conversion, date math) so each can be unit-tested in isolation.

## 4. Functional Requirements

### 4.1 Input Behavior
- The calculation field has an **active listener by default** — as soon as the page loads, the field is ready to receive input without requiring the user to manually click/focus first.
- Input can be done through **two equivalent methods**:
  - Physical keyboard (typing directly)
  - Clicking buttons on the calculator UI
- Both input methods write to the same expression.

### 4.1b Keypad (2.0.0)
- One smart `( )` key, at the start of the memory row (`( ) MC MR M+ M− MS`, all the same width, with a 44×44 tap area on touch screens): it closes a bracket when one is open and the expression can be closed there, otherwise it opens one. `(` and `)` on the keyboard still work separately.
- **Backspace (2.1.0)**: the first key of the top keypad row, `⌫ C % ÷`, in Standard and Scientific. It is a regular key (same size as C) in the function-key style with a 24px ⌫ icon, is disabled while the expression is empty, and keeps the Backspace keyboard shortcut. It replaces the 2.0.0 icon button in the display; Copy stays in the display. CE is on the Delete key.
- Scientific keys sit in four compact rows above the main grid: `sin cos tan π` / `ln log √ x²` / `xʸ e n! EXP` / `INV DEG 1/x Ans`. `x³` is removed (use `xʸ`).
- The display shows status chips: `DEG`/`RAD` and `INV` in Scientific, `M` with the stored value when memory is not empty.

### 4.1c Fullscreen (2.1.0)
- A fullscreen toggle sits in the panel header (next to the history button below 1024px), with the `F` shortcut. It is a toggle button (`aria-pressed`), its tooltip reads "Fullscreen · F" / "Exit fullscreen · F".
- Fullscreen hides the navbar, the guide and the footer; the guide stays in the HTML (hidden) so search engines still read it. Like a calculator app, the layout is exactly one screen tall (`100dvh`) and does not scroll: the panel fills the height, the display keeps its fixed height and the keypads take the spare space (Scientific's function keys stay shorter than the number keys), never shrinking below a minimum (44px, 36px for Scientific's function keys); each keypad's height comes from its row count, so keys never overlap. Screens up to 800px tall (iPhone Safari with its toolbars, small laptops) use tighter spacing and smaller minimums (36px, 26px for Scientific's function keys; 34px and 25px on phones, where the display is 84px and the live preview sits over its free top space) so every mode still fits. Convert and Currency keep their fields and the rate note at full size and let the keypad take the rest. From 1024px up the rail, calculator and history are all screen height. At every width the layout grows up to 960px: on a taller screen (desktop, tablets in portrait) it stops growing and sits centred, so the panel keeps calculator proportions; phones are never that tall and keep the full screen height. Below 1024px the history peek bar is hidden and history opens from the header button. Padding respects the iPhone safe areas (`viewport-fit=cover`). Only a screen too short for the smallest keys (under about 650px) falls back to scrolling inside the calculator.
- History follows the normal layout: side panel from 1024px up, bottom sheet below.
- It uses the browser's Fullscreen API on the whole page when available; where it isn't (iPhone Safari) or the request is refused, the in-page mode alone applies. Leaving the browser's fullscreen (Esc, browser UI) also leaves the mode.
- Leave with the same button, `F` or `Esc`. In fullscreen, `Esc` only leaves fullscreen and does not clear the expression. `F` and `Esc` are ignored while typing in a field or while a dialog is open.

### 4.1d Icons & tap targets (2.1.0)
- Icon style follows state: **Stroke** at rest and when disabled, **Solid** when hovered (mouse only), pressed, or selected/on/open (`aria-selected`, `aria-pressed`, `aria-expanded`, `data-active`). Implemented with `StateIcon` (both styles rendered, CSS picks one from the parent control's state). Purely decorative icons (search field, empty state) stay Stroke.
- Icons are larger: 24px in large icon buttons, the mode rail and the navbar menu; 20px in small icon buttons, the date picker and the steppers. Icon buttons are 44px (large) / 36px (small).
- On touch screens every icon control has at least a 44×44px tap area (`data-hit-area` grows smaller controls without changing their look).

### 4.2 Evaluation Behavior
- **Lazy evaluation**: while the user types/clicks, the display only shows the raw expression (e.g. `12 + 8 * 2`) — not yet calculated.
- The result only appears after the user presses `=` (either by click or the Enter key on keyboard).
- **Result fits one line (2.2.0)**: the result never wraps and never makes the display taller. Its size shrinks to fit the display width (down to 24px); a value still too long is shortened (fewer decimals, then scientific notation such as `1.2193e+17`), while screen readers and History keep the full value. It refits when the screen size changes, on rotation and when entering or leaving fullscreen. Pressing `=` plays one motion on every device, touch included: the expression moves up and shrinks into the history line (300ms), and the result rises in just after it (80ms later). Only transform, opacity and color animate, so the display height and the keys never move, at any width and in fullscreen; pressing a key mid-motion jumps it to the end. Backspace (or CE) on a result plays it backwards: the result sinks out first, then the same expression moves back down and grows into the active line (200ms), ready to edit. Every other way out of a result (C, a new number, an operator) uses the same exit for the result (sinks 16px while fading, 160ms), on touch too. With reduced motion the result appears and leaves without animation.
- **Live preview (2.0.0)**: while typing, a dimmed `LIVE ≈ value` line under the expression shows what `=` would return when the expression is valid. It never replaces the result and is never saved to history — only `=` commits a result.
- **Continuation after result**: pressing a binary operator (+, −, ×, ÷) or power (x^y) right after a result is shown continues the calculation from that result (e.g. `5+3=` → `8`, then `+2=` → `10`). Pressing a digit or function instead starts a fresh expression.
- **Percent semantics**: `%` is relative when directly combined with + or − (e.g. `50+10%` = `55`, i.e. 10% of the left-hand value). Combined with × or ÷, or used standalone, `%` is a flat divide-by-100 (e.g. `200×10%` = `20`).

### 4.3 Mode Switching
- **Mode rail (2.0.0)**: five icon buttons (Standard, Scientific, Convert, Currency, Date) — a vertical rail left of the calculator on desktop/laptop, a horizontal bar above it on tablet/mobile. It is a `tablist`; arrow keys move between modes and `Alt+1` … `Alt+5` jump to a mode. Each button has a tooltip with the mode name and shortcut.
- The labelled mode tabs from v1 are gone: the panel header shows the selected mode's name and its shortcut (`Alt N`). Shortcut hints (`Alt N`, the `/` in History search) are hidden only on touch-only devices (`hover: none` and `pointer: coarse`), not by screen width.
- Below 1024px the rail is a horizontal bar. At every width the selected mode is marked only by its tinted background and solid brand icon (the orange indicator bar was removed in 2.2.0).
- **URL per mode (2.0.0)**: each mode has its own page — `/` (Standard), `/scientific-calculator`, `/unit-converter`, `/currency-converter`, `/date-calculator`. Switching modes updates the URL without a reload (the calculator stays mounted), and the mode always comes from the URL, so links and search results open the right tool. The v1 LocalStorage mode key is removed.
- Memory keys (MC MR M+ M− MS) and the display apply to Standard and Scientific only.

### 4.4 Convert
- Two value fields (From / To), each with a unit picker; the active field receives keypad and keyboard input, and the other field shows the converted value.
- A swap button exchanges From and To. A hint under the fields shows the base rate (e.g. `1 km = 0.621371 mi`).
- Numeric keypad: digits, `00`, `.`, backspace, `C`, `±` (only where negatives make sense, e.g. Temperature), swap.

### 4.5 Currency
- Same layout as Convert; the pickers list currencies by code and name (e.g. `USD · US Dollar`). The default pair is USD → IDR and the last pair is remembered.
- Rates come from [Frankfurter](https://frankfurter.dev) (`api.frankfurter.dev/v1`): free, no API key, official reference rates published once per working day. They are fetched client-side (no backend), cached in LocalStorage, and refetched at most once a day.
- The hint shows the rate and the rate date returned by the API (`date` field), e.g. "Rates as of 1 Dec 2026" — never the time the app fetched it. Offline, the last saved rates are used and labelled with their date.
- **Crypto (2.2.0)**: Fiat | Crypto chips above the fields (same chips as Convert's categories). Crypto lists ten major coins (BTC, ETH, USDT, XRP, BNB, SOL, USDC, DOGE, ADA, LINK; LINK replaced TRX in 2.3.0 after Coinbase dropped it) on one side and any fiat currency on the other; swap works both ways. Prices come from Coinbase's public `exchange-rates` endpoint (no API key); if Coinbase fails or is blocked (as on Indonesian networks), CoinGecko's public `simple/price` endpoint is used, with fiat rates from Frankfurter (2.3.0). Both are fetched client-side, cached in LocalStorage for 5 minutes and used offline with their time shown. A saved pair whose coin is no longer offered falls back to BTC → USD. Coin amounts keep up to 8 decimals.

### 4.6 Date
- A segmented control switches between **Difference** and **Add / Subtract**.
- Difference: From and To dates (calendar date picker + "Today" shortcut); the result shows years/months/days plus total days and weeks.
- **Date picker (2.0.0)**: the app's own calendar (no native `<input type="date">`). It opens as a popover under the field from 1024px up and in a `BottomSheet` below that, where the day cells stretch to fill the sheet. Weeks start on Monday and always show six rows; the title switches to a month list, then to a 12-year page (Days/Months/Years views, the year view since 2.2.0), so a far-off year takes a few taps. The footer holds a "Today" pill and today's date. Keyboard: arrows move by day/week, PageUp/PageDown by month (Shift for a year), Home/End to the start/end of the week, Enter picks, Escape closes and returns focus to the field.
- Add / Subtract: a start date, an Add/Subtract switch and Years/Months/Days steppers; the result shows the resulting date with weekday.

### 4.7 History
- Calculation results are saved to the user's LocalStorage (no backend/database).
- **Layout (2.0.0)**: mode rail, calculator panel (456px) and history panel (380px) side by side from 1024px up; history is always visible. Since 2.3.0 the calculator panel sets the height in every mode (Date included) and the mode rail and history panel match it; the result display in Standard and Scientific has one fixed height on every device and never grows with the screen.
- **Search & filters (2.0.0)**: the history panel holds the app's only search (the navbar search was removed) — matches expressions or results; `/` focuses it. Filter chips: All / Pinned / Today.
- **Pin (2.0.0)**: entries can be pinned; pinned entries are kept when the 25-entry cap trims old ones.
- **Day groups (2.0.0)**: entries are grouped under Today / Yesterday / a date, and each entry has Copy and Pin buttons.
- **Fullscreen (2.1.0)**: history stays a side panel from 1024px up (screen height, next to the calculator) and a bottom sheet below, opened from the header button.
- **Empty state**: "No calculations yet" with a short explanation; a search or filter with no results shows "No matches".
- **Data structure & limit**: each entry stores `expression`, `result`, `id`, `timestamp` and `pinned`; capped at the 25 most recent entries, newest first.
- **Display format**: relative time (e.g. "5 minutes ago") with full timestamp available; entries can be reused to repopulate the active expression.
- **Responsive behavior (below 1024px — tablet & mobile)**: a single calculator column with a History peek bar (latest result) under it. The peek bar or the history button in the panel header opens History in a bottom sheet (modal, about 85% of the viewport height). The sheet closes via its close button, dragging it down, tapping the backdrop, pressing Escape, or reusing an entry. Calculator keyboard shortcuts are paused while any modal is open.

### 4.8 Theming
- **Dark mode only (2.0.0)**: the light theme, the theme toggle and the pre-hydration theme script are removed. `color-scheme: dark` is set on the root.

### 4.9 Navbar, version & changelog
- Navbar: logo, then the release badge `v2.0.0 • 2 Dec 2026` (version and release date, `<time dateTime>`); on the right, Changelog, Feedback (opens the repo's GitHub Discussions in a new tab) and Support. The navbar search is removed.
- **Sticky navbar (2.2.0)**: the navbar stays at the top while the page scrolls, over a blurred, darkened backdrop (solid background where blur isn't supported); a thin border appears once the page has scrolled. In-page links land below it.
- **Hamburger menu (≤768px)**: on tablet and mobile the links collapse into a hamburger button (`aria-expanded`, `aria-controls`) that opens a menu with Changelog, Feedback and Support — a panel covering the page from under the navbar to the bottom of the screen (tablet and mobile alike), with large links (24px text, 64px rows). The page behind can't scroll and keyboard input doesn't reach the calculator while it is open; it also closes when the screen grows past 768px. The icon turns into X while open; it closes via X, Escape or choosing an item, and focus returns to the button. The footer holds no links.
- **Language menu (2.2.0)**: a globe button with the current language code (e.g. `ID`) opens a menu of the ten languages, each written in its own language; on ≤768px the list sits in the hamburger menu. Picking one opens the same mode in that language.
- Hovering or focusing the release badge shows a tooltip with the relative release time in the current language: "Released today", "Released yesterday", "Released 3 days ago", … Clicking it opens the changelog.
- Version and date come from `package.json` and the latest `CHANGELOG.md` entry — never hard-coded.
- Changelog dialog (revamped): a timeline of releases, the newest marked "Latest", grouped New / Changed / Fixed in user-facing language; a centered modal on desktop, a bottom sheet on mobile. Entries stay in English; other languages show a short note saying so.
- The v1 update-notice card, the single-page notice and the snackbar are removed; the release badge and changelog replace the update notice.

### 4.10 SEO & content (2.0.0)
- Every mode page has its own title, description, keywords, canonical URL, Open Graph and Twitter tags, aimed at searches like "online calculator", "scientific calculator", "unit converter", "currency converter" and "date calculator".
- Structured data (JSON-LD): `WebApplication` and `FAQPage` on every page, plus `WebSite` on `/` and `BreadcrumbList` on the sub-pages.
- Under the calculator, each page has a server-rendered guide: an H1, intro, how-to steps, features, reference tables, keyboard shortcuts, an FAQ (`<details>`) and links to the other tools. The copy lives in `src/app/_content/locales/`.
- `sitemap.xml` lists every page in every language with `hreflang` alternates; unknown URLs return a real 404 page (noindex) with links to every tool.

### 4.10b Languages (2.2.0)
- Ten languages: English, Bahasa Indonesia, 简体中文, हिन्दी, Español, Français, Português, Русский, 日本語 and Deutsch. Right-to-left languages (e.g. Arabic) are out of scope for now.
- English keeps the unprefixed URLs; every other language uses the same slugs under its code (`/id/unit-converter`, `/ja/date-calculator`). `/en/…` redirects to the unprefixed URL.
- No automatic redirect from the browser language: the URL decides the language, and people switch with the language menu.
- Everything visible is translated: interface, accessible names, guide, FAQ, page titles and descriptions, the 404 page. Each page sets `<html lang>`, a canonical URL and `hreflang` alternates (plus `x-default`).
- Numbers keep one format in every language (`1,234.5`) so expressions read the same everywhere; dates and relative times follow the language.
- Chinese, Japanese and Hindi use a system font for their script, since Geist has no such glyphs.

### 4.11 LocalStorage keys
- `calcsss-history`, `calcsss-memory` (v1), plus `calcsss-converter` (Convert category and units), `calcsss-currency-pair`, `calcsss-currency-kind` (Fiat or Crypto, 2.2.0) and `calcsss-currency-rates` (cached Frankfurter response) since 2.0.0, and `calcsss-crypto-rates` (cached Coinbase response) since 2.2.0.
- Removed v1 keys are cleaned up on load: `calcsss-history-open`, `calcsss-calculator-mode`, `calcsss-theme`, `calcsss-last-seen-version`.

## 5. Non-Functional / Technical Considerations

- **Order of operations**: calculations must follow standard math rules (PEMDAS), including parentheses handling.
- **Floating point precision**: needs handling for JavaScript floating point precision issues, especially relevant in scientific mode.
- **Angle unit (scientific mode)**: defaults to degrees; user can toggle to radians via the Deg/Rad button in Scientific mode.
- **Quality gate**: lint, typecheck, unit tests, build and end-to-end tests (including WCAG 2.1 A/AA checks with axe) run in CI: the critical end-to-end tests on every push to `dev`, the full suite on every push to `staging`; `main` is updated only after `staging` is green and reviewed.
- **Layout**: one-page app shell — navbar, main area, footer. The main area is as tall as the active calculator panel (its height depends on the mode), and the history column matches that height (never shorter than the Standard panel) and scrolls internally, so there is no empty space under the calculator. On screens taller than the content, the remaining space sits below the footer as plain page background; on shorter screens the page scrolls. Changelog / Feedback / Support live in the navbar (in the hamburger menu on ≤768px); the footer shows no version number — the version appears in the navbar release badge and the changelog.

## 6. Out of Scope

- Replacing the committed result with live calculation (the 2.0.0 live preview is a hint only)
- Light theme (removed in 2.0.0)
- Backend/database (server-side storage, cross-device sync, etc.)

## 7. Open Questions / To Be Defined

- PWA manifest (installability, icons, theme-color) — shipped in v0.0.3 (`manifest.ts`), no longer open
- Currency rates provider — decided: Frankfurter (`api.frankfurter.dev/v1`); crypto prices: Coinbase (2.2.0)

---
*This document will continue to be updated as the project progresses.*
