# Release checklist — next version

Version: **2.2.0** (minor: new features; `node deploy.js preview` should show 2.2.0).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://calcsss.vercel.app
- Figma: https://www.figma.com/design/Fb9sqpeuJdFcSEMIqiLhAJ

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - Mode rail: orange indicator removed at every width (selected = tinted background + solid icon)
  - Date picker: year list (12-year pages) after the month list
  - Currency: Fiat | Crypto chips, ten coins priced from Coinbase (5-minute cache)
  - Ten languages under URL prefixes (en unprefixed), language menu in navbar and NavMenu, translated UI,
    guide, metadata, JSON-LD, `hreflang`, sitemap and 404
  - Sticky navbar with a blurred backdrop and a border once scrolled
  - Result after `=`: one line that shrinks to fit (scientific notation when needed), display height fixed,
    slide-in animation on touch devices too, none with reduced motion
  - Check on the Vercel preview: crypto prices load (Coinbase is blocked in the sandbox), `/en` redirect,
    language switch on a real phone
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
