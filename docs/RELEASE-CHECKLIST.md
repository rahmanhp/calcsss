# Release checklist — next version

Version: **2.1.0** (agreed with Rahman; the `feat:` commits give a minor bump — `node deploy.js preview` confirms).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Fullscreen mode (button in the panel header, `F`, `Esc`), with history as a side panel from 1024px up and a
    bottom sheet below; Fullscreen API plus an in-page fallback for iPhone Safari
  - Backspace next to C (`⌫ C % ÷`) in Standard and Scientific (removed from the display); `( )` moved into the memory row
  - Fullscreen fills the screen height (`100dvh`, flexible keys, safe areas) instead of scaling; no peek bar below 1024px
  - Hamburger menu: panel covering the page under the navbar, large links, page scroll locked
  - Icon rule: Stroke at rest and disabled, Solid on hover, pressed, selected, on or open (`StateIcon`)
  - Bigger icons and a 44×44px tap area for icon controls on touch screens
  - Guide copy and FAQ (Backspace, fullscreen, `F` shortcut), PRD, TESTING, README, CLAUDE.md
  - Figma: `KeyBackspace`, `ModeHeader` Fullscreen=Off|On, Fullscreen icons, ButtonIcon 44/36, Stroke/Solid by state,
    "Website v2 — Fullscreen" section
  - E2E: `fullscreen.spec.ts` (screen height, no scroll), Backspace / `( )` position, menu scroll lock, tap-area check; unit test for `useFullscreen`
  - 2.0.2 checklist archived in `docs/history/`
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI is green on the latest `dev` push (check job and e2e job)
- [ ] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [ ] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch and tag yourself instead of running `release` again (a second run bumps the version again)
- [ ] Tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`)

## 4. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] Production: release badge shows the new version and date, changelog opens, every route loads
