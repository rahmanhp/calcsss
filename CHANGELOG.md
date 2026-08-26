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

### Improvements

* Version numbers now bump more predictably with each release.

### Bug Fixes

* Fixed buttons, links, and other clickable elements that could stay looking "pressed" after tapping and dragging away on touch devices.
* Fixed tooltips getting stuck open after tapping on touch devices — they now only show on hover or keyboard navigation.
* Fixed a leftover visual glitch on history entries after tapping and dragging away on touch devices.

## [0.1.1](https://github.com/rahmanhp/calcsss/compare/v0.1.0...v0.1.1) (2026-08-26)

### Bug Fixes

* Fixed the release process so it completes reliably
* Fixed animation glitches across several parts of the app
* Fixed a range of smaller button and animation issues

## [0.1.0](https://github.com/rahmanhp/calcsss/compare/v0.0.4...v0.1.0) (2026-08-25)

### Chores

* Version bump to mark the 0.1.0 milestone release

## [0.0.4](https://github.com/rahmanhp/calcsss/compare/v0.0.3...v0.0.4) (2026-08-25)

### Bug Fixes

* Fixed results overlapping on the display when a new one appeared
* Fixed resizing animation glitches across the app

## [0.0.3](https://github.com/rahmanhp/calcsss/compare/v0.0.2...v0.0.3) (2026-08-25)

### Features

* Calcsss can now be installed as an app
* Improved SEO and page metadata

### Bug Fixes

* Fixed calculator buttons not always responding to taps
* Fixed tooltip animation glitches
* Fixed dropdown and dialog animation glitches
* Fixed inconsistent text-selection styling
* Fixed a development-only indicator showing by mistake
* Fixed digit animation glitches during fast typing

## [0.0.2](https://github.com/rahmanhp/calcsss/compare/v0.0.1...v0.0.2) (2026-08-24)

### Chores

* Routine version bump, no functional changes to the app

## [0.0.1](https://github.com/rahmanhp/calcsss/compare/v0.0.0...v0.0.1) (2026-08-24)

### Bug Fixes

* Fixed dropdown and tooltip animations
* Fixed text selection on the display
* Redesigned the app's link preview image

## [0.0.0](https://github.com/rahmanhp/calcsss/tree/v0.0.0) (2026-08-24)

### Features

* Standard and Scientific calculator modes
* Calculation history, reusable back into the active expression
* Memory functions (MC / MR / M+ / M−)
* Light, dark, and system theming
* Full keyboard support
