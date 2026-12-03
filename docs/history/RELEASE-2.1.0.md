# Release checklist — 2.1.0 (released 2026-12-03)

Version: **2.1.0** (agreed with Rahman; the `feat:` commits give a minor bump — `node deploy.js preview` confirms).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
Archived after the release.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Fullscreen mode (button in the panel header, `F`, `Esc`), with history as a side panel from 1024px up and a
    bottom sheet below; Fullscreen API plus an in-page fallback for iPhone Safari
  - Backspace next to C (`⌫ C % ÷`) in Standard and Scientific (removed from the display); `( )` moved into the memory row
  - Fullscreen fills the screen height (`100dvh`, flexible keys, safe areas) instead of scaling; no peek bar below 1024px
  - Hamburger menu: panel covering the page under the navbar, large links, page scroll locked
  - Icon rule: Stroke at rest and disabled, Solid on hover, pressed, selected, on or open (`StateIcon`)
  - Bigger icons and a 44×44px tap area for icon controls on touch screens
  - Guide copy and FAQ (Backspace, fullscreen, `F` shortcut), PRD, TESTING, README, CLAUDE.md
  - Figma: `KeyBackspace`, `ModeHeader` Fullscreen=Off|On, Fullscreen icons, ButtonIcon 44/36, Stroke/Solid by state,
    "Website v2 — Fullscreen" section (full height, plus a 390×664 iPhone Safari Scientific frame), full-panel
    `NavMenu`, 4th Scientific function row in `Keypad`
  - E2E: `fullscreen.spec.ts` (screen height, no scroll), Backspace / `( )` position, menu scroll lock, tap-area check; unit test for `useFullscreen`
  - 2.0.2 checklist archived in `docs/history/`
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
  - Fullscreen keys overlapped on iPhone Safari (toolbars leave ~664px); fixed in `ffe441c` with fixed-height
    keypads and a `max-height: 800px` tightening, plus an e2e check at 390×664.
- [x] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [x] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [x] `node deploy.js preview` shows the intended version (pass a target if not)
- [x] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch and tag yourself instead of running `release` again (a second run bumps the version again)
- [ ] Tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`)
  - The cloud session can't push tags: `v2.1.0` exists locally on the release commit `968948e` but has to be
    pushed from Rahman's machine (`git fetch origin && git tag -f v2.1.0 968948e && git push origin v2.1.0`).

## 4. Deploy

- [x] `node deploy.js deploy` (or `npm run deploy`)
  - `dev` → `staging` → `main` pushed; the Vercel CLI login step after it failed in the sandbox (no network for
    `vercel login`), which is non-fatal: the push to `main` triggered the production deployment.
- [x] `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment is READY
- [x] Production: release badge shows the new version and date, changelog opens, every route loads
