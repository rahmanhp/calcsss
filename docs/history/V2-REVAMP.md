# v2 revamp — 2.0.0 (closed)

Released **2 Dec 2026** as 2.0.0 (`feat!`, a major bump). Tag `v2.0.0` on GitHub, deployed to production on
Vercel; `dev`, `staging` and `main` were in sync at release. Kept here as a record; the current rules live in
`CLAUDE.md` (v2 UI section), `PRD.md` and `DEVELOPMENT.md`.

## What changed from v1

- **Five modes** on a mode rail — Standard, Scientific, Convert, Currency, Date — each on its own route
  (`/`, `/scientific-calculator`, `/unit-converter`, `/currency-converter`, `/date-calculator`). The mode comes
  from the URL instead of LocalStorage. Convert, Currency and Date are new.
- **Layout:** desktop/laptop show rail + calculator (456px) + history (380px) side by side; below 1024px a
  single column with a horizontal rail, `HistoryPeek` and history in a native `<dialog>` bottom sheet.
- **History:** search, filters (All / Pinned / Today), pins (pinned entries are never trimmed), live preview
  of the result while typing.
- **Dark mode only:** the light theme, theme toggle and pre-hydration theme script were removed.
- **Navbar:** release badge (version + date, "Released N days ago"), changelog dialog, Support; Send Feedback
  and navbar search removed; hamburger menu on ≤768px.
- **Icons:** Phosphor replaced by Lite Icons — Solid inside clickable controls, Stroke for decorative icons.
- **Date picker:** the app's own Monday-first calendar (popover from 1024px, bottom sheet below) replaced the
  native date input.
- **SEO:** per-mode metadata and JSON-LD, a server-rendered guide with FAQ under the calculator, sitemap,
  real 404 page, a new link-only Open Graph image.
- **Currency rates:** Frankfurter, no key, cached in LocalStorage, refetched at most daily; the API's rate
  date is shown.

## Design

Figma file "Calcsss": v2 screens on the Application page ("Calcsss — Website v2 — *" sections), components on
Design System, icons in Foundations > Iconography. v1 screens were frozen on Archive; rejected concepts and v1
component docs moved to Trash.

## Left open after release

- Search Console submission and an Open Graph cache refresh were considered and dropped.
- Lint and e2e tests were not in CI yet; added after 2.0.0 (see `docs/RELEASE-CHECKLIST.md`).
