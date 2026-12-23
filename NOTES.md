# Project Description

Web-based calculator built as a personal playground project to sharpen coding and design skills — not aiming to be groundbreaking, since similar apps already exist, but built with attention to detail on interaction and motion design.

## Tech Stack:
- Framework: Next.js (App Router) + TypeScript
- Styling: CSS Modules with a global token system (foundations from Lite Design System; Calcsss keeps its own colors and fonts)
- Animation: GSAP
- Theming: Dark mode only (since 2.0.0)
- Icons: Lite Icons (@liteds/icons-react)
- Storage: Browser LocalStorage (calculation history, no backend)
- Testing: Vitest (unit), Playwright + axe-core (end-to-end, accessibility)
- Hosting: Vercel
- Design: Figma
- License: Calcsss License (`LICENSE`): the repo is public, free for personal and commercial use, not for sale. New third-party assets (fonts, icons, images) need a compatible license, listed in `LICENSE` and the README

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
- "Jawab dulu" / "konfirmasi dulu" means answer or propose only: no files changed, nothing run that changes state.
- Break every job into short numbered steps and keep track of what is done and what is not; report results compactly.
- New npm dependencies: pin a version that is at least two weeks old.
- Work only on `dev` (→ `staging` → `main`). `main` is updated only after Rahman reviewed `staging` and found no errors; errors are fixed on `dev` first. A session that opens on a `claude/*` branch switches to `dev` and deletes
  that branch locally; the sandbox can't delete branches on GitHub, so Rahman deletes it in the GitHub UI.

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

## Development, release & deploy:
- Setup, scripts, checks before pushing, branches, release/deploy commands, troubleshooting and version reset live in [DEVELOPMENT.md](DEVELOPMENT.md).
- Release checklist: [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md). SEO notes: [docs/SEO.md](docs/SEO.md). Finished notes are archived in `docs/history/`.
- Calcsss is the reference setup for Rahman's other projects: keep its tooling, CI and docs structure clean enough to copy.
- Cloud (Claude Code) sessions are the single source of truth for code, releases and Git tags; a local clone is only a documentation copy Rahman makes himself during a pause. Never ask Rahman to run commands locally or to create tags.
- Before a new major version, the last release of the current major is snapshotted in Figma: its production screens go to the "Archive" page (matching what is already there) with every component detached.
