# Release checklist — 2.0.2 (released)

Version: **2.0.2**, released and deployed on 3 Dec 2026 (tag `v2.0.2`).
Tick `[x]` when an item is done; write a note under an item when something needs changing.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - commitlint `commit-msg` hook; empty `pre-commit` hook removed
  - 2.0.1 checklist archived in `docs/history/`
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] Locally: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [x] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [x] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [x] `node deploy.js preview` shows the intended version (pass a target if not)
- [x] `node deploy.js release "chore: release 2.0.2"` — run once; the branch was pushed by hand and Rahman
      pushed the tag (the cloud session can't push tags)
- [x] Tag `v2.0.2` is on GitHub (`git ls-remote --tags origin`)

## 4. Deploy

- [x] `node deploy.js deploy` (or `npm run deploy`)
- [x] `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment is READY
- [x] Production: release badge shows the new version and date, changelog opens, every route loads
