# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

<!--
  DRAFT — pending unreleased entries since v0.2.0. Not yet a released version
  section; keep appending here as work lands, then convert into a proper
  `## [x.x.x]` heading (with date + compare link) when cutting the next release.
  Target semver: patch (fix-only so far) — confirm actual bump via
  `node scripts/prebump.js` before running `release`, since `node deploy.js
  preview` (dry-run) always under-reports the bump: standard-version skips
  all lifecycle scripts (including `prebump`) in `--dry-run` mode.

  ### Bug Fixes
  - Fixed `node deploy.js release` aborting the entire pipeline (leaving
    `staging`/`main` unsynced and Vercel un-deployed) whenever `npx vercel
    --yes` failed, e.g. an expired CLI session ("Error: Not authorized").
    `run()` uses `execSync`, which throws on any non-zero exit — an
    uncaught throw mid-script skipped every step after it. Wrapped the
    `vercel --yes` call in try/catch so branch sync (`staging` → `main`)
    always completes even if the Vercel CLI step fails; the warning tells
    you to re-run `npx vercel --yes` manually once re-authenticated.
-->

## [0.2.0](https://github.com/rahmanhp/calcsss/compare/v0.1.1...v0.2.0) (2026-08-26)

### Features

* Reworked the version-bump pipeline so bump level always follows literal conventional-commit semantics (`feat` → minor, `feat!`/`BREAKING CHANGE` → major, `fix` → patch), instead of being silently demoted a level while the package is still pre-1.0 (`standard-version`'s built-in `preMajor` behavior). Implemented via a `scripts/prebump.js` lifecycle hook wired through `.versionrc.js`'s `scripts.prebump`, since a custom top-level `whatBump` in `.versionrc.js` is never actually read by `standard-version` (confirmed dead code, removed).

### Bug Fixes

* Fixed stuck `pressed`/`:active` state on tap-and-drag-away across 6 more clickable components that were still using native `:active` instead of Pointer Events: `Link` (and `LinkDialog` by extension), `CardNotification` close button, `Snackbar` close button, `Dropdown` trigger, `DropdownItem`, and the History `entryExpression`/`result` rows in `PanelHistory` (refactored into a `HistoryEntryRow` subcomponent to allow two independent `usePressableState` instances per entry).
* Fixed tooltip appearing and getting stuck open on tap on touch devices. Root cause: `TooltipTrigger`'s `onFocus` fired for both pointer-triggered focus (tap) and keyboard-triggered focus (Tab), with no way to tell them apart — `onMouseEnter` already had a hover-capability guard, but `onFocus` did not. Fixed by tracking whether the most recent focus came from a pointer interaction and skipping the tooltip show in that case, so it now only appears on hover or genuine keyboard navigation.
* Fixed leftover native `:active` background-color feedback on History `.entryExpression` / `.result` (in `PanelHistory.module.css`), which could stay visually "stuck" after a tap-and-drag-away on touch devices. Migrated to the `[data-pressed="true"]` attribute selector already used by the shared Pointer Events pattern, for consistency and correctness.

### Refactors

* Added `usePressableProps` to `usePressableState.ts` — a helper that bundles `data-pressed` + the four pointer handlers (down/up/leave/cancel) into one spreadable props object, while still forwarding any external pointer handlers passed in by the consumer. Removes ~6 lines of repeated wiring per component.
* Applied `usePressableProps` across 11 pressable points in 8 components: `Button`, `ButtonIcon`, `ButtonIconHelper`, `Link`, `CardNotification`, `Snackbar`, `Dropdown`, `DropdownItem`, and `PanelHistory` (`HistoryEntryRow`'s expression + result rows). `ButtonCalculatorScientific` / `ButtonCalculatorStandard` were intentionally left untouched — they rely on `useCalculatorButtonPress` (keybinding-aware press state), a different hook shape than `usePressableState`.
* Extracted `MOTION_DURATION` (previously duplicated as `0.05` in both `DisplayCalculator.tsx` and `PanelHistory.tsx`) into a single shared constant in `src/app/_utils/motion.ts`, so tuning the base animation duration only requires editing one place.

### Tests

* Added `usePressableState.test.ts` (3 tests): default state, toggling via `setPressed`, and state isolation across separate hook instances.
* Added `PanelHistory.test.tsx` (5 tests): reuse-expression / reuse-result via click and keyboard (Enter/Space), and per-entry pressed-state isolation + reset on pointer leave/cancel (regression coverage for the stuck-state bug above).
* Total automated suite: 110 tests passing across 6 test files (up from 97 tests / 4 files before this batch).

### Docs

* `TESTING.md`: added the two new automated test files to the coverage table; added manual checklist items for the 6 newly-migrated Pointer Events components, the tooltip-on-tap fix, and the History pressed-background fix.
* `README.md`: updated the Testing section description to reflect actual current coverage (was previously only mentioning `calculatorEngine.ts`).
* `PRD.md`: marked the PWA manifest open question as resolved (shipped in v0.0.3, `manifest.ts` already exists in the codebase).

## [0.1.1](https://github.com/rahmanhp/calcsss/compare/v0.1.0...v0.1.1) (2026-08-26)

### Bug Fixes

* Restored the full release pipeline in `deploy.js` and added the `preview` action (dry-run version check before committing to a release)
* Fixed animation glitches across several components
* Fixed a range of smaller button and animation issues found during manual testing

## [0.1.0](https://github.com/rahmanhp/calcsss/compare/v0.0.4...v0.1.0) (2026-08-25)

### Chores

* Version bump to mark the 0.1.0 milestone release

## [0.0.4](https://github.com/rahmanhp/calcsss/compare/v0.0.3...v0.0.4) (2026-08-25)

### Bug Fixes

* Fixed result-stacking issue on the display when a new result is generated
* Fixed resize transition behavior across 11 affected component files

## [0.0.3](https://github.com/rahmanhp/calcsss/compare/v0.0.2...v0.0.3) (2026-08-25)

### Features

* Add PWA manifest (installable app support)
* Add unit test coverage for calculator input handling and hooks (Vitest + Testing Library)
* Meta improvements for SEO and metadata consistency

### Bug Fixes

* Fixed pointer events not registering correctly on calculator buttons
* Fixed tooltip animation (label fade + box resize on message change)
* Fixed dropdown and dialog animation behavior
* Fixed `::selection` styling not applying consistently across display and global scope
* Fixed devIndicators showing unintentionally in development mode
* Fixed digit flash animation using GSAP Flip on rapid input

## [0.0.2](https://github.com/rahmanhp/calcsss/compare/v0.0.1...v0.0.2) (2026-08-24)

### Chores

* Routine version bump, no functional changes to the app

## [0.0.1](https://github.com/rahmanhp/calcsss/compare/v0.0.0...v0.0.1) (2026-08-24)

### Bug Fixes

* Fixed dropdown and tooltip animations
* Fixed text selection on the display calculator
* Redesigned OG image

## [0.0.0](https://github.com/rahmanhp/calcsss/tree/v0.0.0) (2026-08-24)

### Features

* Standard and Scientific calculator modes
* Calculation history, reusable back into the active expression
* Memory functions (MC / MR / M+ / M−)
* Light, dark, and system theming
* Full keyboard support
