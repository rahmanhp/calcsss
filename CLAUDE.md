# Calcsss — Claude Code guide

@NOTES.md

The notes above are the shared project instructions (language, tone, workflow, review
priorities, release commands). In **Claude Code**, edit files in the repo directly; the
"Code Delivery Format" section (Before/After blocks, never full files) applies to chat
sessions on claude.ai only. Everything else applies here too — reply in Bahasa Indonesia,
and confirm the approach with Rahman before changing code.

Product requirements: see [PRD.md](PRD.md). Manual QA checklist: see [TESTING.md](TESTING.md).

## Working rules

- Develop, fix and test only on `dev`. A push to `dev` only creates a Vercel preview — that
  preview is where changes get checked.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then
  `release` once and `deploy` (updates `staging` and `main` together). Never push to
  `staging` or `main` on your own, and never run `npm run checkpoint` / `npm run deploy`
  before that go-ahead.
- Fixes to a feature that has not reached production go into the pending release, not a
  separate patch version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries)
  before running `release`; `.versionrc.js` skips the generated changelog.
- Before calling work done: `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`,
  then check the change in the browser at desktop (1440), laptop (1024), tablet (768) and
  mobile (375), light and dark, Standard and Scientific.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in
  `.claude/settings.json` sets the repo's `user.name` / `user.email` at the start of each
  session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to
  commit messages or PR descriptions.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as`
  in commit-and-tag-version. Commits since the last tag set the bump (`fix` → patch,
  `feat` → minor, `!` / `BREAKING CHANGE:` → major). To force a version, use
  `node deploy.js release "msg" <x.y.z|major|minor|patch>` (passed as `RELEASE_AS`).
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should
  always equal `dev` right after a deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does
  not support TypeScript 7 yet; upgrading TypeScript breaks `npm run lint`.

## v1 UI (released as 1.0.0, Nov 2026)

- Desktop/laptop: calculator column (456px panel) and history column side by side; history
  is always visible and scrolls inside a column that matches the calculator's height.
- Tablet/mobile (≤768px): single column; history opens in `BottomSheet` (native modal
  `<dialog>`; closes via X, drag down, backdrop tap, Escape, or reusing an entry).
  Calculator keyboard shortcuts pause while any `<dialog>` is open.
- Panels follow the active theme (non-inverse tokens). Navbar holds Send Feedback /
  Changelog / Support This (footer on ≤425px); the footer never shows the version — the
  version appears only in the changelog dialog.
- Figma file "Calcsss" (key `Fb9sqpeuJdFcSEMIqiLhAJ`): v1 screens are in the
  "Calcsss — Website v1 — *" sections; v0 screens are frozen (detached) on the "Archive"
  page. Component property names match the code props (`hasHistoryButton`,
  `hasCloseButton`, `Theme`, `Device`). Code Connect is not available on the current
  Figma plan (Pro), which would need Organization/Enterprise.
