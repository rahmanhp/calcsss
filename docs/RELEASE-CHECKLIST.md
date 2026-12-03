# Release checklist — next version

Version: **TBD** (agree it with Rahman; `node deploy.js preview` shows what the commits give).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Fullscreen: calculator centred below 1024px; on tall screens (desktop and tablets in portrait) the layout stops at 960px and is centred
  - Hamburger menu: closes when the screen grows past 768px (the page no longer stays locked); typing while it is
    open no longer reaches the calculator
  - E2E for all of the above
  - 2.1.0 checklist archived in `docs/history/`
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI is green on the latest `dev` push (check job and e2e job)
- [ ] In the cloud session: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [ ] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`)
- [ ] Production: release badge shows the new version and date, changelog opens, every route loads
