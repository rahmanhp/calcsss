# Release checklist — 2.0.1 (released)

Version: **2.0.1**, released and deployed on 3 Dec 2026 (tag `v2.0.1`).
Tick `[x]` when an item is done; write a note under an item when something needs changing.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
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

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [x] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [x] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [x] `node deploy.js preview` shows the intended version (pass a target if not)
- [x] `node deploy.js release "chore: release X.X.X" [X.X.X]`
- [x] Tag `v2.0.1` is on GitHub (pushed from Rahman's machine; the cloud session cannot push tags)

## 4. Deploy

- [x] `node deploy.js deploy` (or `npm run deploy`)
- [x] `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment is READY
- [x] Production: release badge shows the new version and date, changelog opens, every route loads
