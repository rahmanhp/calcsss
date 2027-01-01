# Calcsss — Claude Code guide

@NOTES.md

The notes above are the shared project instructions. In **Claude Code**, edit files in the repo directly; "Code Delivery
Format" applies to chat sessions on claude.ai only. Everything else applies here too: reply in Bahasa Indonesia, and confirm
the approach with Rahman before changing code.

## Read before you start

This file is loaded in every session, so it stays short. Open the one that fits the task:

| Task | File |
| ---- | ---- |
| Requirements | [PRD.md](PRD.md) |
| Setup, scripts, branches, CI, release, deploy, troubleshooting | [DEVELOPMENT.md](DEVELOPMENT.md) |
| Tests and the manual checklist | [TESTING.md](TESTING.md) |
| Changing the UI, languages, rates, icons or fullscreen | [docs/UI-NOTES.md](docs/UI-NOTES.md), the part you change |
| Routes, metadata, sitemap, IndexNow | [docs/SEO.md](docs/SEO.md) |
| Figma, and every release that changes the UI | [docs/FIGMA.md](docs/FIGMA.md) |
| A release | [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md) |

## Working rules

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Never hand Rahman
  commands to run on a local machine and never rely on his local clone; work around anything the sandbox can't do.
- Develop, fix and test only on `dev`. Bundle commits into one push.
- Before a push: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e files the change touches
  (`PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium` in the sandbox), then look at a UI change in the browser at 1440,
  1024, 900, 768 and 375 in every mode. The full e2e suite runs in Actions, not in the sandbox.
- Vercel builds a preview of `dev` only when the last commit message of the push contains `[preview]`: use it when Rahman
  should check something or only Vercel can show it. After a push, wait for CI, and with `[preview]` also for the preview,
  and check the change there before reporting the work as done.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and `checkpoint`
  (`dev` → `staging`, waits for the full suite). Never push to `staging` on your own.
- After `checkpoint` is green, stop: give Rahman the staging preview and wait for the review. Errors are fixed on `dev` and go
  through `checkpoint` again, without a second `release`. Run `npm run deploy` (`staging` → `main`) only after Rahman says
  the review found no errors; the go-ahead to release doesn't cover it.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before `release`, which refuses
  to run without it.
- Tags and GitHub Releases come from the "Tag releases" workflow after `deploy`. Never ask Rahman to create, move or delete a
  tag; if one is missing, re-run the workflow (see DEVELOPMENT.md).
- Dependabot opens monthly grouped updates on `dev`; test each in the sandbox, then squash-merge it. Major upgrades are their
  own task. TypeScript stays on `~6.0`: typescript-eslint does not support 7 yet.
- A new flow or route gets an e2e test. Accessibility issues found by axe go in `KNOWN_ISSUES` (`tests/e2e/a11y.spec.ts`) only
  with Rahman's OK, and come out once fixed.
- Calcsss is the reference setup for Rahman's other projects: keep tooling, CI and docs consistent and copyable.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`); never commit as Claude. The SessionStart hook in `.claude/settings.json`
  sets `user.name` / `user.email`; check `git config user.name` before the first commit of a session.
- No `Co-Authored-By`, `Claude-Session` or other Claude attribution in commit messages or PR descriptions. The commit hook
  refuses them.
