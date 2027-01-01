# Calcsss

A web-based calculator built as a personal playground project to sharpen coding and design skills. Not intended to reinvent the calculator — similar apps already exist — but built with close attention to interaction and motion design detail.

**Live app:** [calcsss.vercel.app](https://calcsss.vercel.app) · **Feedback:** [GitHub Discussions](https://github.com/rahmanhp/calcsss/discussions)

## Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | CSS Modules with a global design token system (foundations from Lite Design System) |
| Animation | GSAP |
| Theming | Dark mode |
| Icons | [Lite Icons](https://www.npmjs.com/package/@liteds/icons-react) |
| Storage | Browser LocalStorage (no backend) |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel |
| Design | Figma |

## Features

- **Five modes** — Standard, Scientific, Convert, Currency and Date, switched from the mode rail (`Alt+1`…`Alt+5`).
- **Standard & Scientific** — shared core parser/evaluator, scientific mode adds trigonometric, logarithmic, and other advanced operations.
- **Convert, Currency & Date** — unit conversion by category, currency conversion with daily reference rates from [Frankfurter](https://frankfurter.dev) cached offline plus crypto prices (Fiat | Crypto chips), and date difference / add & subtract with a Monday-first calendar picker with month and year lists (popover on desktop, bottom sheet on tablet/phone).
- **Evaluation with live preview** — the display shows the raw expression while typing with a dimmed `≈` preview; the result is committed only after `=`.
- **Calculation history** — saved to LocalStorage, capped at the 25 most recent entries (pinned entries stay), searchable, filterable, and reusable back into the active expression.
- **Release badge** — the current version and release date sit next to the logo, with a "Released today / yesterday / N days ago" tooltip and a changelog dialog.
- **Memory functions** — `MC` / `MR` / `M+` / `M−`, persisted to LocalStorage.
- **Copy to clipboard** — copy the current result or any history entry.
- **Dark mode** — a single dark theme since 2.0.0.
- **Full keyboard support** — every button on the calculator has an equivalent keyboard binding.
- **Fullscreen** — press `F` (or the button in the panel header) to hide everything but the calculator and history and fill the screen height, like a calculator app; `F` or `Esc` leaves it. Works on iPhone too, without the browser's fullscreen.
- **Touch-friendly icons** — Stroke icons at rest, Solid when hovered, pressed or selected, with at least a 44×44px tap area on touch screens.
- **Ten languages** — English, Bahasa Indonesia, 简体中文, हिन्दी, Español, Français, Português, Русский, 日本語 and Deutsch, each under its own URL (`/id/…`, `/ja/…`), switched from the language menu.
- **Search-friendly pages** — every mode has its own URL (`/scientific-calculator`, `/unit-converter`, `/currency-converter`, `/date-calculator`) with its own metadata, structured data and a written guide with FAQ, in every language with `hreflang` links.
- **Responsive history** — on desktop & laptop the calculator and history sit side by side with history always visible; below 1024px (tablet & mobile) history opens in a bottom sheet (drag down, tap outside, or press Escape to close).

## Feedback

Calcsss is open for feedback in [GitHub Discussions](https://github.com/rahmanhp/calcsss/discussions), in any language:

- [Suggest an idea](https://github.com/rahmanhp/calcsss/discussions/new?category=ideas)
- [Report a bug](https://github.com/rahmanhp/calcsss/discussions/new?category=bug-reports)
- [Ask a question](https://github.com/rahmanhp/calcsss/discussions/new?category=q-a)

## Getting Started

Install dependencies (Node version from `.nvmrc`):

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

Unit tests use [Vitest](https://vitest.dev): the expression evaluator, keypad input, unit, currency and date math, history storage, and components such as the `Calculator`, `PanelHistory`, `BottomSheet` and `DatePicker`. End-to-end tests use [Playwright](https://playwright.dev) with [axe-core](https://github.com/dequelabs/axe-core) on the production build, on desktop and mobile: every route, the main flows, layout at five widths and accessibility. See [`TESTING.md`](./TESTING.md) for the full list and the manual checklist.

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e
```

## Continuous Integration

GitHub Actions runs lint, typecheck, unit tests, build and the critical e2e tests on every push to `dev` (`ci-dev.yml`), and the full e2e suite on every push to `staging` (`ci.yml`); `main` is updated only after the `staging` run passed and Rahman reviewed `staging`. Dependabot opens monthly grouped updates on `dev` (see DEVELOPMENT.md).

## Project Structure

```
src/app/
  (en)/          # English pages, without a prefix
  [locale]/      # The same pages in the nine other languages; both share _templates/site-layout
  global-not-found.tsx  # The one 404 page
  _components/   # Reusable functional components (Component.tsx + Component.module.css + index.ts)
  _content/      # Guide/SEO copy per mode and language (locales/), metadata / JSON-LD builders
  _i18n/         # Languages, URL helpers, translated interface strings, useI18n()
  _foundations/  # Design tokens: color, typography, dimension, elevation, motion
  _hooks/        # Shared hooks (pressed state, keyboard shortcuts, breakpoints)
  _patterns/     # Page-level composed sections (Calculator, Navbar, Footer, ModeGuide)
  _templates/    # App shell
  _utils/        # Core logic: expression engine, input, history, memory, units, currency, dates
tests/e2e/       # Playwright end-to-end and accessibility tests
docs/            # Release checklist, SEO notes, archived notes
```

Each component follows the same shape: functional component, its own CSS Module, and a barrel `index.ts` export. Styling variants are driven by `data-*` attributes (e.g. `data-pressed`) rather than conditional class names.

## Versioning & Release

This project uses [`commit-and-tag-version`](https://github.com/absolute-version/commit-and-tag-version) (a maintained fork of `standard-version`) with Conventional Commits. Bump behavior is customized via `.versionrc.js`:

- `fix:` → patch bump
- `feat:` → minor bump
- Breaking change footer or `!` → major bump

**Note:** `scripts/prebump.js` computes the version and its output always replaces `--release-as`. Always run `node deploy.js preview` first to confirm the resulting version before running `release`. If the preview shows the wrong version, pass a target with `node deploy.js release <major|minor|patch|x.x.x>` — `deploy.js` forwards it to `prebump.js` via the `RELEASE_AS` environment variable.

`release` bumps the version and pushes the tag to `dev`. `checkpoint` then merges `dev` into `staging` and waits for the full test run. Rahman reviews the staging preview; errors are fixed on `dev` and go through `checkpoint` again. `deploy` merges the reviewed `staging` into `main`, which triggers the Vercel deployment. Develop and test on `dev` first (a Vercel preview is built when the last commit message contains `[preview]`); run `release` only once `dev` is confirmed bug-free. The full steps, troubleshooting and the release checklist are in [`DEVELOPMENT.md`](./DEVELOPMENT.md) and [`docs/RELEASE-CHECKLIST.md`](./docs/RELEASE-CHECKLIST.md).

## Documentation

| File | What it holds |
|---|---|
| [`LICENSE`](./LICENSE) | License terms |
| [`PRD.md`](./PRD.md) | Product requirements |
| [`DEVELOPMENT.md`](./DEVELOPMENT.md) | Setup, scripts, checks, branches, release, deploy, troubleshooting |
| [`TESTING.md`](./TESTING.md) | Automated tests and the manual checklist |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release notes |
| [`docs/RELEASE-CHECKLIST.md`](./docs/RELEASE-CHECKLIST.md) | Checklist for the next release |
| [`docs/SEO.md`](./docs/SEO.md) | Routes, metadata, structured data and what to update |
| [`docs/history/`](./docs/history) | Archived notes, such as the v2 revamp |
| `CLAUDE.md`, `NOTES.md` | Working rules for Claude |

## License

Free for personal and commercial use under the **Calcsss License** (see [`LICENSE`](./LICENSE)):

- You may use, copy, modify and share Calcsss free of charge, including in company and client projects.
- You may not sell or resell it, modified or not, as source code, a template, an app or through any paid channel.
- Keep the license and copyright notice with every copy you share.

The source is public, but because selling is not allowed this is not an open source license in the OSI sense. Third-party
material keeps its own license: Geist fonts ([SIL OFL 1.1](./public/fonts/OFL.txt)), icons by
[Lite Icons](https://liteicons.vercel.app) (Rahman HP), [GSAP](https://gsap.com/standard-license) and the other npm packages.
