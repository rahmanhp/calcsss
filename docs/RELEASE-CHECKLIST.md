# Release checklist — next version

Version: **next** (set it once the scope is known; `node deploy.js preview` shows what `release` will produce).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - (list the changes here)
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI on `dev` is green (while the push triggers are off: every check with the full `npm run test:e2e` in the
      cloud session)
- [ ] Vercel preview of `dev`: every mode at 1440, 1024, 900, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language (internal-only changes can be skipped or
      summed up in one line)
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Staging review

- [ ] `npm run checkpoint`, in the background: merges `dev` into `staging` and waits for the full CI run (while the push
      triggers are off: `SKIP_STAGING_CI=1 npm run checkpoint`)
- [ ] Rahman reviews the staging preview. Errors are fixed on `dev`, then `checkpoint` again (no second `release`)
- [ ] Rahman says the review found no errors

## 5. Deploy

- [ ] `npm run deploy` (while the push triggers are off: `SKIP_STAGING_CI=1 npm run deploy`)
- [ ] `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`); if not,
      re-run the workflow from the cloud session (never ask Rahman to tag)
- [ ] Production: release badge shows the new version and date, changelog opens, every route loads, sitemap shows
      the release date, `robots.txt` allows everything (previews disallow everything)
- [ ] "IndexNow" workflow run on `main` is green (HTTP 200/202); if it did not run, dispatch it from the cloud
      session (`gh api -X POST repos/rahmanhp/calcsss/actions/workflows/indexnow.yml/dispatches -f ref=main`)

## 6. Before a new major (only when the next release bumps the major)

- [ ] Snapshot the last release of the current major in Figma: copy its production screens to the "Archive" page,
      matching the layout and conventions already there, and detach every component instance
- [ ] Note the snapshot in `CLAUDE.md` (Figma notes) before the new major's design work starts
