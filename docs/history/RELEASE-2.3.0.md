# Release checklist — 2.3.0

Version: **2.3.0** (released 20 Dec 2026).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Lite Icons (`@liteds/icons-react`) and Lite foundations (space, radius, border, motion, elevation)
  - Fixed result display height; rail and history match the panel (Date included)
  - Crypto: TRX → LINK, CoinGecko fallback when Coinbase is blocked
  - iPhone Home Screen app name
  - Tooling from lite: manual CI, Dependabot, retag, `ignoreCommand`, robots blocks previews, dependency updates
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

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
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`); if not,
      re-run the workflow from the cloud session (never ask Rahman to tag)
  Not done: GitHub Actions did not start the job (account billing / spending limit). The tag API is refused from
  the sandbox, so `v2.3.0` waits until Actions runs again; then dispatch tag.yml from the cloud session.
- [x] Production: release badge shows the new version and date, changelog opens, every route loads, sitemap shows
      the release date, `robots.txt` allows everything (previews disallow everything)
- [x] "IndexNow" workflow run on `main` is green (HTTP 200/202); if it did not run, dispatch it from the cloud
      session (`gh api -X POST repos/rahmanhp/calcsss/actions/workflows/indexnow.yml/dispatches -f ref=main`)
  Note: the workflow was blocked by the same billing issue; the sandbox sent the 50 sitemap URLs with the same
  request instead (HTTP 200).

## 5. Before a new major (only when the next release bumps the major)

- [ ] (not a major) Snapshot the last release of the current major in Figma: copy its production screens to the "Archive" page,
      matching the layout and conventions already there, and detach every component instance
- [ ] (not a major) Note the snapshot in `CLAUDE.md` (Figma notes) before the new major's design work starts
