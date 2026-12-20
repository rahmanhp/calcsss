# Release checklist — 2.2.1 (released 2026-12-05)

Version: **2.2.1** (patch: SEO fixes).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
Archived after the release.

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Sitemap `lastModified` is the live release's date from `CHANGELOG.md` (shared with the release badge),
    not the build time
  - IndexNow: public key file in `public/` and `.github/workflows/indexnow.yml` (successful Production
    `deployment_status` or `workflow_dispatch`) submits every sitemap URL to api.indexnow.org
  - Unit test for the sitemap date, e2e test for the key file, `docs/SEO.md` updated
  - Figma: `Navbar` `Scrolled=Off|On`; `Display` description documents the `=` / Backspace motion
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] In the cloud session: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`
- [x] Vercel preview of `dev`: no UI change in this release; key file and sitemap checked
- [x] Rahman confirms `dev` is bug-free and says to release (go-ahead given with the task)

## 3. Release

- [x] `CHANGELOG.md` entry written by hand, user-facing language
- [x] `node deploy.js preview` shows the intended version (2.2.1)
- [x] `node deploy.js release "chore: release 2.2.1"` — run once

## 4. Deploy

- [x] `node deploy.js deploy` (or `npm run deploy`)
- [x] `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment is READY
- [x] "Tag releases" workflow is green and tag `v2.2.1` is on GitHub
- [x] Production: key file served as text/plain; `/sitemap.xml` lists 50 URLs, all with lastmod 2026-12-05
- [x] IndexNow run on `main` is green (HTTP 202, 50 URLs submitted)

## 5. Before a new major (only when the next release bumps the major)

- Not applicable (patch release)
