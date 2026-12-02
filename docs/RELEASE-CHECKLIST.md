# Release checklist — next version

Version: **to be decided by Rahman** (`node deploy.js preview` shows what the commits give).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Tooling taken from lite-icons: lint and Playwright e2e in CI, `typecheck` script, `.nvmrc`,
    no Vercel builds for Dependabot branches
  - E2E tests: routes, calculator and history, converters, date picker, layout at 5 widths, accessibility (axe)
  - Docs: `DEVELOPMENT.md`, `TESTING.md` overview, `docs/`
- [x] Accessibility issues found by axe: fixed in this version, `KNOWN_ISSUES` is empty
  - Muted text (`--color-text-neutral-quaternary`) raised from #6D6D6D to #888888 (≥4.5:1); calendar
    outside days use it too, the `quinary` token is gone
  - Guide tables and the changelog dialog's content can get keyboard focus to scroll
  - Release badge's accessible name starts with its visible text (`v2.0.0 2 Dec 2026, open the changelog`)
  - [x] Figma: muted text in Design System → Components recoloured from #6D6D6D / #4F4F4F to #888888
    (the file has no color variables; the screens inherit it from the components)

## 2. Checks on `dev`

- [ ] CI is green on the latest `dev` push (check job and e2e job)
- [ ] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [ ] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]`
- [ ] Tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`)

## 4. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] Production: release badge shows the new version and date, changelog opens, every route loads
