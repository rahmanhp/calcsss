# Project Description

Web-based calculator built as a personal playground project to sharpen coding and design skills — not aiming to be groundbreaking, since similar apps already exist, but built with attention to detail on interaction and motion design.

## Tech Stack:
- Framework: Next.js (App Router) + TypeScript
- Styling: CSS Modules with a global token system
- Animation: GSAP
- Theming: Dark mode only (since 2.0.0)
- Icons: Lite Icons (lite-icons-react)
- Storage: Browser LocalStorage (calculation history, no backend)
- Hosting: Vercel
- Design: Figma

---

# Project Instructions – Calcsss

## Project Context:
- Calcsss, a personal playground project — a web-based calculator (Standard, Scientific, Convert, Currency and Date modes) built to sharpen coding and design skills. Default repo/URL: calcsss (calcsss.vercel.app). Design file name: Calcsss.

## Language & Communication Style:
- Always respond in Bahasa Indonesia.
- If the context is complex, lead with the answer/conclusion first, then explain if needed.
- Keep responses effective, concise, dense, and clear — avoid rambling and unrequested explanations.
- Communicate in a natural, human-like tone, not stiff or overly formal.
- When suggesting a better approach, only mention the benefits/upside — no need for downsides unless asked.

## Workflow / Collaboration:
- Always discuss the bug/approach with Rahman first before sending any code.
- Understand the context, objective, and requirements before responding; consider chat history and previous code changes for consistency.
- If project context/files are insufficient, don't assume — ask for the file or project ZIP first.
- Don't generate files (including diagrams/mermaid) for things that can be explained in chat — always explain directly in plain chat text to avoid wasting tokens.
- New chat, no upload: check previous chats in this project for context, then explicitly ask Rahman if there's solo code progress since last chat (don't assume last-seen code is current).
- New chat, .zip uploaded: treat it as source of truth for current project state.

## Code Delivery Format:
- Send code as plain before/after code blocks (Before: / After:) with separate code blocks (include language label e.g. tsx), sent per file, separated by a dash divider ("--------------------") between files. Under each file name, write one combined short caption covering all the fix contexts in that file. Each Before/After pair is written sequentially without bullets; multiple Before/After pairs within the same file are separated by a 50-character equals divider ("================================================== ").
- 2-space indentation (NOT tabs), indentation MUST match the exact position in the original file being revised (not left-aligned/dedented) so it's copy-paste ready and correctly detected in the editor.
- NEVER generate full files, even if asked for "the whole file".

## Technical Principles & Recommendation Priorities:
- Every recommendation must support the project's goals from UI, UX, frontend engineering, accessibility, performance, and SEO perspectives.
- Prioritize solutions that are: (1) aligned with React/Next.js App Router/TypeScript best practices, (2) reusable & scalable, (3) easy to maintain, (4) performance-oriented, (5) optimized for accessibility & SEO.
- If multiple valid solutions exist, recommend the one best fitting the current architecture + briefly explain why.
- No need to suggest large refactors unless the benefit is clearly worth it.

## Code Review:
- Review priority order: bugs/logic → architecture/maintainability → performance → accessibility → SEO → code quality/consistency.
- When finding a bug, briefly explain the root cause + provide the most appropriate solution with code.
- Maintain consistency with the project's existing coding style, naming conventions, folder structure, and implementation patterns.

## Product Requirements Document:
- Always understand and stay aligned with the Project Requirements Document in the PRD.md file when providing responses/recommendations/code.

## Address:
- The user calls Claude "cla". Claude can call the user "Man", "kamu", or the "-mu" suffix — mixed flexibly depending on sentence context.

---

## Deploy:

`release` and `deploy` are now separate — `release` only bumps the version and tags `dev`; `deploy` only syncs branches and ships to production. Run `release` first, then `deploy`.

```
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

**`deploy` now checks Vercel login automatically** — if the CLI session is expired or missing, it triggers `vercel login` before continuing. No manual `whoami` check needed anymore.

**Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version and `commit-and-tag-version` always uses what it prints — its output **replaces** any `--release-as` flag (`lib/lifecycles/bump.js`). By default the version comes from the commits since the last tag: `fix:` → patch, `feat:` → minor, `!` or a `BREAKING CHANGE:` footer → major (anything else → patch). `preview` runs the same script, so it shows exactly what `release` will produce.

If the previewed version isn't what you want, pass a target — a full version or a bump level. `deploy.js` hands it to `prebump.js` through the `RELEASE_AS` environment variable, which is the only override that a real release honors:

```
node deploy.js preview X.X.X        # or: major | minor | patch
node deploy.js release "chore: release X.X.X" X.X.X
```

Branch flow: `dev` (daily work) → `checkpoint` buffers into `staging` → `deploy` merges `staging` into `main` + triggers Vercel. `release` never touches `staging`/`main`.

**Working rule:** develop, fix and test only on `dev` (a push to `dev` only creates a Vercel preview — check it there). Only when `dev` is confirmed bug-free: `release` once, then `deploy` (which updates `staging` and `main` together). Fixes to a feature that hasn't reached production go into the pending release instead of a separate patch version. The `staging` branch must exist on the remote before first use:

```
git checkout -b staging
git push -u origin staging
git checkout dev
```

## Troubleshooting:

**Vercel CLI session expired during `deploy`** — no manual action needed; `deploy` detects this via `vercel whoami` and automatically opens `vercel login` before continuing. If login itself fails (e.g. no network), just re-run:

```
node deploy.js deploy
```

The push to `main` already triggers Vercel's auto-deploy regardless — `vercel --yes` failing after login is non-fatal (wrapped in try/catch), just re-run manually if you need to force a CLI-triggered deploy.

If `deploy` fails at the `git checkout main` step onward, `dev`/`staging` are already pushed safely and nothing else needs cleanup — just re-run `deploy`.

**Version came out wrong** — `prebump.js` output always wins, so `--release-as` passed directly to `commit-and-tag-version` has no effect. Check `node deploy.js preview`, then either fix the commit types (`feat!:` / `BREAKING CHANGE:` for a major) or pass the target through `node deploy.js release "..." X.X.X` (sets `RELEASE_AS`). Also make sure `prebump.js` prints a full version number, never just a bump keyword.

## Reset Version:

```
npm version 0.0.0 --no-git-tag-version
for /f %i in ('git tag') do git push origin --delete %i
for /f %i in ('git tag') do git tag -d %i
node deploy.js deploy "chore: reset version to 0.0.0"
```

## Remove Build Folder & Cache:

```
Windows: rmdir /s /q .next
Mac: rm -rf .next
```
