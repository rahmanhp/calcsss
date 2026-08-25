# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [0.1.0](https://github.com/rahmanhp/calcsss/compare/v0.0.2...v0.1.0) (2026-08-25)

### Features

* Add type prop (text/icon) to ButtonCalculatorStandard & ButtonCalculatorScientific
* Resize buttons: Standard to 62×62px (24px icon), Scientific to 48×48px (20px icon)
* Calculator layout (Standard & Scientific) now uses min-width/max-width of 320px
* Scientific grid changed from 4 to 5 columns; Standard grid gains a new row (x², x^y, √)
* New buttons: Backspace (icon, deletes digits one at a time for numbers), MS (Memory Store), INV (toggles inverse functions: sin↔asin, cos↔acos, tan↔atan, ln↔eˣ, log↔10ˣ), Ans (inserts last result), x³ (cube)
* New keybindings: C→Escape, CE→Delete, Backspace→Backspace (separated, no more overlap)

### Bug Fixes

* Fixed ^ token in the display incorrectly using the brand-primary color
* Fixed overlapping keybindings for C/CE/Backspace (previously C was bound to both Escape and Delete, CE was bound to Backspace)
* Removed a duplicate Backspace condition block in handleInput (Calculator.tsx) that caused dead code

## [0.0.2](https://github.com/rahmanhp/calcsss/compare/v0.0.1...v0.0.2) (2026-08-24)

### Bug Fixes

* Redesigned OG image

## [0.0.1](https://github.com/rahmanhp/calcsss/compare/v0.0.0...v0.0.1) (2026-08-24)

### Bug Fixes

* Fixed dropdown and tooltip animations
* Fixed text selection on the display calculator

## [0.0.0](https://github.com/rahmanhp/calcsss/tree/v0.0.0) (2026-08-24)

### Features

* Standard and Scientific calculator modes
* Calculation history, reusable back into the active expression
* Memory functions (MC / MR / M+ / M−)
* Light, dark, and system theming
* Full keyboard support
