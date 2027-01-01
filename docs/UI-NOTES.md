# UI notes

Decisions behind the v2 UI, and what to keep in mind when changing a part of it. Read the part you are about to change.
The Figma file has its own notes in [FIGMA.md](FIGMA.md), search and languages in [SEO.md](SEO.md).

## v2 UI (2.0.0)

- Dark mode only: no light theme, no theme toggle, no pre-hydration theme script.
- Five modes on a mode rail (Standard, Scientific, Convert, Currency, Date): vertical rail left of
  the calculator on desktop/laptop, horizontal bar above it on tablet/mobile. The panel header
  shows the selected mode name and its `Alt N` shortcut, replacing v1's labelled mode tabs. Each mode has its own route
  (`/`, `/scientific-calculator`, `/unit-converter`, `/currency-converter`, `/date-calculator`) under
  `src/app/(en)/` (English) and `src/app/[locale]/` (the other languages); the mode comes from the URL, not LocalStorage.
- Desktop/laptop: rail + calculator panel (456px) + history panel (380px) side by side; history
  is always visible. The calculator panel sets the row height in every mode (Date included); the vertical rail and the
  history panel stretch to it (2.3.0). The result display (Standard/Scientific) has a fixed height (108px) on every
  device and in fullscreen, never growing with the screen; only fullscreen on a short phone (≤800px tall, <1024px wide)
  uses 84px, with the live preview laid over the display's free top space. Below 1024px (tablet/mobile, `useIsNarrowViewport` = `max-width: 1023px`): single column, horizontal rail (since 2.2.0 no indicator bar at any width: the selected mode is the tinted background + solid brand icon),
  `HistoryPeek` bar under the calculator, history in `BottomSheet` (native modal `<dialog>`;
  closes via X, drag down, backdrop tap, Escape, or reusing an entry). Calculator keyboard
  shortcuts pause while any `<dialog>` is open.
- Navbar: logo + `ReleaseBadge` (`v2.0.0 • 2 Dec 2026`, tooltip "Released today / yesterday /
  N days ago"), Changelog, Feedback (GitHub Discussions, `FEEDBACK_URL`), Support. The navbar search and the theme toggle are
  removed; search lives only in History. Since 2.2.0 the navbar is sticky: the blur sits on `::before` (a
  `backdrop-filter` on the header itself would trap `NavMenu`'s fixed panel), `.appShell` has `flex-shrink: 0` so
  sticky lasts the whole page, and a sentinel + IntersectionObserver sets `data-scrolled` for the border. On ≤768px the links collapse into a hamburger menu
  (`NavMenu`: a panel covering the page under the navbar, large links, page scroll locked on `html` and `body`, keys kept from the calculator, closes past 768px); the footer holds no links and never shows the version. Version/date come from `package.json` and `CHANGELOG.md`, never hard-coded.
- Result (2.2.0): one line, never taller than the line height. `DisplayCalculator` measures the mono character width
  and sets `--result-scale` (min 24px); `fitResultText` drops decimals, then switches to exponent form; the full value
  stays in a visually hidden span. The `=` motion is one FLIP timeline in `DisplayCalculator`:
  layout jumps to the final state, then the row (snapshot from the previous render: top, height, font size, color) is
  scaled/translated back from its old place and the result rises in after `RESULT_MOTION_DELAY` (`_utils/motion.ts`).
  Transform/opacity/color only (no font-size transitions); any change mid-motion calls `finishResultTimeline`. Backspace/CE on a
  result is the same FLIP backwards (`returnTimelineRef`, only when the row text is unchanged and grows; it starts
  after `RESULT_MOTION_DELAY` so the result is gone first); every result exit sinks by `RESULT_MOTION_OFFSET`
  (`RESULT_EXIT_DURATION`). Runs
  on touch, off with `usePrefersReducedMotion`. E2e that check GSAP motion can't use `openApp`'s fixed clock.
- Shortcut hints (`Alt N` in the panel header, `/` in History search) follow `data-kbd` on `<html>`, set before the first
  paint by `_utils/keyboard.ts`: `⌥ N` on a Mac, `Alt N` elsewhere, hidden on touch only until a keyboard is used.
- Key names: a key with a text label starts its accessible name with that text ("MC, Memory clear", `getKeyName` in
  `_utils/keyName.ts`), so voice control finds it (WCAG 2.5.3).
- Static export: every page is a plain file in `out/`. No proxy, server action, `redirects()` in `next.config.ts` or
  `next start`; redirects go in `vercel.json`, and a new route handler or metadata file needs `dynamic = "force-static"`.
  `npm run start` serves `out/` like Vercel (`scripts/serve-static.mjs`).
- Never render something from the clock or the browser on the first render of a server-rendered component: the HTML is from
  the last build. The footer year comes from the release date for that reason.
- Changelog: loaded from `/changelog.json` when the dialog opens (`ChangelogContent`), so no page carries it.
- 404: one static `404.html` (`src/app/global-not-found.tsx`), complete in English without JavaScript, then switched to the
  language of the URL.
- Date fields use the app's own `DatePicker` (`src/app/_components/date-picker/`): `DatePickerPopover` (portal,
  non-modal `<dialog>`) from 1024px up, `BottomSheet size="auto"` below; Monday-first, always six weeks. Since 2.2.0
  the title cycles days → months → years (a 12-year page) so far-off years are a few taps away.
- Foundations (2.3.0): `src/app/_foundations/` follows the Lite Design System (`rahmanhp/lite`, `tokens/*.json`)
  structure and names, while Calcsss keeps its own colors (`color-system.css` + semantic `--color-*` in `index.css`)
  and fonts (Geist / Geist Mono). `dimension.css`: `--space-0…24` (4px steps), `--radius-none|sm|md|lg|xl|full` plus
  Calcsss's `--radius-2xl` (24px panels), `--border-default|strong`; `elevation.css`: Calcsss's dark `--shadow-md|lg|xl`,
  `--blur-bar` (16px, kept) and `--blur-overlay`; `motion.css`: `--duration-fast|normal|slow`, `--ease-out|in-out`
  (CSS transitions; GSAP keeps `_utils/motion.ts`); weights `--font-weight-regular|medium|semibold`. Use tokens in CSS
  Modules; off-scale values (6px, 10px, 14px, 200ms…) stay raw so the look doesn't change.
- Icons: Lite Icons (`@liteds/icons-react`, pinned exactly; since 2.3.0, replacing `lite-icons-react`): Stroke
  components are `XStrokeIcon`, Solid `XSolidIcon`. Phosphor is no longer used. Since 2.1.0 icons in controls follow state:
  Stroke at rest and disabled, Solid on hover/pressed/selected/on/open — use `<StateIcon stroke={XIcon} solid={XSolidIcon} />`
  (`src/app/_components/icon/`) as a direct child of the control; the swap is pure CSS in `globals.css`
  (`[data-icon]`, add `data-icon-host` to a non-button host). Decorative icons (search field, empty state) stay plain
  Stroke; a pinned history item uses the brand color. Icon buttons are 44px (large) / 36px (small) with 24/20px icons;
  add `data-hit-area` to any control under 44px so touch screens get a 44×44 tap area.
- Backspace (2.1.0): a regular function `KeyCalculator` first in the `⌫ C % ÷` row in Standard and Scientific; disabled when
  empty; Copy stays in the display. The smart `( )` key starts the memory row (`( ) MC MR M+ M− MS`).
- Fullscreen (2.1.0): `useFullscreen` (Fullscreen API on `<html>` plus an in-page fallback for iPhone Safari) lives in
  `AppShell`; it hides Navbar, guide (kept in the HTML, `hidden`) and Footer. `F` toggles, `Esc` leaves (capture phase,
  so it doesn't clear). The stage is `100dvh` and the layout fills it like a calculator app (no transform scale, no page
  scroll): the panel fills the height and the keypads take the spare space (`flex-grow` = rows × `--key-weight`, never below
  `--key-min` rows, `1fr` rows, so keys can't overlap; styled from the panels' modules via `:global([data-fullscreen="true"])`;
  `max-height: 800px` tightens spacing for iPhone Safari); at every width it stops at 960px tall and is centred (`margin-block: auto`; tall desktops and tablets in portrait, phones never reach it); below 1024px the column stays centred; HistoryPeek is hidden below 1024px; safe-area insets with `viewport-fit=cover`.
- SEO: per-mode metadata and JSON-LD come from `src/app/_content/` (`modeContent.ts`, `seo.ts`); the
  guide under the calculator (`ModeGuide`) is server-rendered. Write English copy first, then every translation;
  update `sitemap.ts` when adding a route (details in `docs/SEO.md`). The sitemap's `lastModified` is the live
  release's date from `CHANGELOG.md` (`getCurrentRelease` in `_utils/changelogFile.ts`, shared with the release badge).
  IndexNow: the public key file in `public/<key>.txt` and `.github/workflows/indexnow.yml` (on a successful Vercel
  Production `deployment_status`, or `workflow_dispatch`) submit every sitemap URL to api.indexnow.org.
- Languages (2.2.0): ten locales in `src/app/_i18n/config.ts` (en, id, zh, hi, es, fr, pt, ru, ja, de). English
  keeps unprefixed URLs (`src/app/(en)/`); the others live under `/<code>/…` (`src/app/[locale]/`). Both root layouts
  render `SiteLayout` (`_templates/site-layout/`), which sets `<html lang>`. `/en/…` redirects (308) to the unprefixed path
  in `vercel.json`. No redirect from the browser language: the language changes only through `LanguageMenu` (navbar) or the
  language list in `NavMenu`. UI strings live in `src/app/_i18n/messages/` (typed by the English `Messages`, read
  with `useI18n()`: `m`, `format`, `plural`), guide content in `src/app/_content/locales/`; a unit test checks every
  locale has the same keys, placeholders and guide structure. Numbers keep the en-US format in every language;
  dates and relative times use the locale. The changelog stays English (other languages show a note). zh, ja and
  hi get a system script font via `--font-script` (Geist has no such glyphs).
- Currency rates: Frankfurter (`api.frankfurter.dev/v1`, no key), cached in LocalStorage, refetched
  at most daily; show the API's rate date ("Rates as of …"), not the fetch time. Crypto (2.2.0): Fiat | Crypto
  chips above the fields; ten coins priced from Coinbase's public `exchange-rates` endpoint (no key), cached as
  `calcsss-crypto-rates` for 5 minutes; coins keep 8 decimals. Since 2.3.0, when Coinbase fails or times out (8s;
  it is blocked on Indonesian networks) prices come from CoinGecko's `simple/price` (USD) with fiat from Frankfurter,
  and the rest of the visit skips Coinbase. TRX was replaced by LINK (Coinbase dropped it).
