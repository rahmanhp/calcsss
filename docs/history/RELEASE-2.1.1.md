# Release checklist — 2.1.1 (released 2026-12-03)

Version: **2.1.1** (patch: only `fix:`, `chore:`, `ci:` and `docs:` commits since 2.1.0).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
Archived after the release.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Fullscreen: calculator centred below 1024px; on tall screens (desktop and tablets in portrait) the layout stops at 960px and is centred
  - Hamburger menu: closes when the screen grows past 768px (the page no longer stays locked); typing while it is
    open no longer reaches the calculator
  - E2E for all of the above
  - 2.1.0 checklist archived in `docs/history/`
  - Releases run fully in cloud sessions: the "Tag releases" workflow tags release commits after `deploy`
    (it created `v2.1.0` and `v2.1.1`); `release` pushes only `dev`; `deploy` skips the Vercel CLI without a login
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] In the cloud session: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [x] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [x] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [x] `node deploy.js preview` shows the intended version (pass a target if not)
- [x] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Deploy

- [x] `node deploy.js deploy` (or `npm run deploy`)
- [x] `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment is READY
- [x] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`)
- [x] Production: release badge shows the new version and date, changelog opens, every route loads
