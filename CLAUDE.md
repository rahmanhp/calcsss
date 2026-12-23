# Calcsss — Claude Code guide

@NOTES.md

The notes above are the shared project instructions (language, tone, workflow, review
priorities, release commands). In **Claude Code**, edit files in the repo directly; the
"Code Delivery Format" section (Before/After blocks, never full files) applies to chat
sessions on claude.ai only. Everything else applies here too — reply in Bahasa Indonesia,
and confirm the approach with Rahman before changing code.

Product requirements: [PRD.md](PRD.md). Developer guide (setup, scripts, release, deploy,
troubleshooting): [DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md). Release
checklist, SEO notes and archived notes: [docs/](docs).

## Working rules

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Rahman
  clones the repo by hand, on his own, only when he knows no development is planned for a while; that clone is
  documentation, never something to rely on or sync with. Never hand Rahman commands to run on a local machine, and
  work around anything the sandbox can't do.
- Git tags are always handled in the cloud: the "Tag releases" workflow tags each release after `deploy`; if it fails
  or a tag is missing, re-run it from the session (`gh api -X POST repos/rahmanhp/calcsss/actions/workflows/tag.yml/dispatches -f ref=main`).
  Never ask Rahman to create, move or delete a tag. The same workflow creates each tag's GitHub Release from
  `CHANGELOG.md` (`scripts/github-releases.js`); the session itself can't create releases.
- Design snapshot before a major: when the next release is a new major (e.g. v2 → v3, which comes with a design
  revamp), the last release of the current major (e.g. the final 2.x) gets a snapshot in Figma before the new
  major's design work starts. Copy that version's production screens to the "Archive" page, following the layout and
  conventions already there (section naming, placement next to the frozen v1 screens), and detach every component
  instance so later component changes never alter them. Nobody needs to ask for it: notice the major bump and do it.
  v0 and v1 are already handled; ignore them.
- Figma stays in sync on its own: when a minor or patch release changes the UI, update the current major's screens
  ("Application"), foundations ("Foundations") and components ("Components") to match production without being
  asked. A new major's design revamp (e.g. v3) starts only when Rahman asks for it.
- Develop, fix and test only on `dev`. A push to `dev` only creates a Vercel preview — that
  preview is where changes get checked.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then
  `release` once and `checkpoint` (`dev` → `staging`, waits for CI). Never push to `staging` on your own.
- After `checkpoint` is green, stop: give Rahman the staging preview and wait for the review. Errors (CI or review) are
  fixed on `dev` and go through `checkpoint` again, without a second `release`. Run `npm run deploy`
  (`staging` → `main`) only after Rahman says the staging review found no errors; the go-ahead to release doesn't cover it.
- Fixes to a feature that has not reached production go into the pending release, not a
  separate patch version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries)
  before running `release`; `.versionrc.js` skips the generated changelog.
- Before a push to `dev`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e files the change
  touches, then check a UI change in the browser at desktop (1440), laptop (1024), the tablet range (900), tablet (768)
  and mobile (375), in every mode (dark only since 2.0.0). In this cloud sandbox, run e2e with
  `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- E2e runs in GitHub Actions to save tokens: a push to `dev` runs the `@critical` tests (`ci-dev.yml`), a push to
  `staging` the full suite (`ci.yml`), and `checkpoint` and `deploy` both need that run to pass. Don't run the full
  suite in the sandbox while Actions works. Bundle commits into one push. After a push, wait for CI and for the Vercel
  preview to be Ready and check the change there before reporting the work as done.
- Dependabot opens monthly grouped updates on `dev` (npm minor/patch, GitHub Actions); test each in the sandbox,
  then squash-merge it. Major upgrades are their own task.
- A new flow or route gets an e2e test in `tests/e2e/`. Accessibility issues found by axe go in
  `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` only with Rahman's OK, and come out once fixed.
- Calcsss is the reference setup for Rahman's other projects: keep tooling, CI and docs consistent and copyable.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in
  `.claude/settings.json` sets the repo's `user.name` / `user.email` at the start of each
  session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to
  commit messages or PR descriptions.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as`
  in commit-and-tag-version. Commits since the last tag set the bump (`fix` → patch,
  `feat` → minor, `!` / `BREAKING CHANGE:` → major). To force a version, use
  `node deploy.js release "msg" <x.y.z|major|minor|patch>` (passed as `RELEASE_AS`).
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should
  always equal `staging` right after a deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does
  not support TypeScript 7 yet; upgrading TypeScript breaks `npm run lint`.

## v2 UI (2.0.0)

- Dark mode only: no light theme, no theme toggle, no pre-hydration theme script.
- Five modes on a mode rail (Standard, Scientific, Convert, Currency, Date): vertical rail left of
  the calculator on desktop/laptop, horizontal bar above it on tablet/mobile. The panel header
  shows the selected mode name and its `Alt N` shortcut, replacing v1's labelled mode tabs. Each mode has its own route
  (`/`, `/scientific-calculator`, `/unit-converter`, `/currency-converter`, `/date-calculator`) under
  `src/app/[locale]/(app)/`; the mode comes from the URL, not LocalStorage.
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
- Shortcut hints (`Alt N` in the panel header, `/` in History search) show at every width and are hidden only on
  touch-only devices (`(hover: none) and (pointer: coarse)`).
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
  keeps unprefixed URLs; the others live under `/<code>/…`. One root layout at `src/app/[locale]/layout.tsx` sets
  `<html lang>`; `src/proxy.ts` rewrites unprefixed paths to `/en/…` and 308-redirects `/en/…` to the unprefixed
  path. No redirect from the browser language: the language changes only through `LanguageMenu` (navbar) or the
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
- Figma file "Calcsss" (key `Fb9sqpeuJdFcSEMIqiLhAJ`): v2 screens are on the "Application" page in
  the "Calcsss — Website v2 — *" sections. The former "Design System" page is split in two, both in the Lite file's
  doc format: "Foundations" (one "Foundations / <Name>" frame each for Color, Typography, Layout, Shapes, Elevation,
  Materials, Motion, Iconography, Logo, Imagery) and "Components" ("Components / Overview", "Components / Shared" for
  the logos, one "Components / Web / <Name>" frame per component). Main components live inside those frames: icons
  (Stroke/Solid variants) in "Foundations / Iconography", component sets in their own doc's Variants section. On each
  release, update the `ReleaseBadge` text and `ListChangelog` (latest three releases). 2.1.0 adds the
  "Calcsss — Website v2 — Fullscreen" section (full-height screens, including a 390×664 iPhone Safari Scientific frame; their PanelCalculator/Keypad are detached so keys can grow), the `KeyBackspace` component (regular key, first in the C row; `( )`
  starts `MemoryRow`), `ModeHeader` `Fullscreen=Off|On`, the full-panel `NavMenu` and the Fullscreen Enter/Exit icons; icon instances follow the Stroke/Solid state rule. v1 screens are frozen (detached)
  on "Archive"; v1 component docs and rejected concepts are on "Trash". Component property names
  match the planned code props. Code Connect is not available on the current Figma plan (Pro).
  2.2.0: `ModeRailItem` Active has no indicator; `DatePicker` adds `View=Years` (12-year page); `PanelCalculator`
  Currency variants have the Fiat | Crypto `Kind` chips plus `Mode=Currency Crypto`; the "Components / Web / LanguageMenu" doc holds
  `LanguageButton` (Default/Hover/Open, in the Laptop/Desktop navbar), `LanguageOption`, `LanguageMenu` and
  `NavMenuLanguage` (the language grid in `NavMenu`); the Globe icon is in "Foundations / Iconography". CJK/Hindi names use Noto
  Sans SC/JP/Devanagari in Figma. New desktop screens: Currency Crypto, Language menu open, Year picker open.
  `Navbar` has `Scrolled=Off|On` (On: black 72% + background blur 16, 1px #3D3D3D bottom border); the `Display`
  description documents the `=` / Backspace FLIP motion.
