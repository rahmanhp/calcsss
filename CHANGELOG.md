# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [2.5.0](https://github.com/rahmanhp/calcsss/compare/v2.4.0...v2.5.0) (2027-01-01)

### Improvements

* Lighter pages: every page is now served as a ready-made file, and the changelog loads only when you open it
* Shortcut hints match your device: ⌥ on a Mac, Alt everywhere else
* The app icon fits the round and rounded icon shapes on Android
* A mistyped link shows the page with all the tools right away, even before the rest has loaded

### Bug Fixes

* Pages no longer redraw themselves right after opening since the year changed
* Voice control and screen readers now find the MC, MR and 00 keys by the text you see on them

## [2.4.0](https://github.com/rahmanhp/calcsss/compare/v2.3.0...v2.4.0) (2026-12-23)

### Features

* Calcsss is open for feedback: the new Feedback link in the top bar (or the menu on phones) takes you to GitHub Discussions, where you can share an idea, report a bug or ask a question in any language

## [2.3.0](https://github.com/rahmanhp/calcsss/compare/v2.2.1...v2.3.0) (2026-12-20)

### Improvements

* A fresh coat from the Lite design system: crisper icons from Lite Icons, and spacing, corners and motion that follow Lite's foundations, with the same colors and fonts you know
* The answer area in Standard and Scientific keeps one steady height on every screen, in fullscreen too, so the keys no longer jump around
* The mode bar and the history panel now line up with the calculator in every mode, Date included
* Added to your iPhone Home Screen, Calcsss now shows up by its own name

### Bug Fixes

* Crypto prices load again where Coinbase is blocked: Calcsss switches to CoinGecko on its own
* Chainlink (LINK) replaces TRON in Crypto, since TRON prices are no longer available; a saved TRON conversion switches back to BTC → USD

## [2.2.1](https://github.com/rahmanhp/calcsss/compare/v2.2.0...v2.2.1) (2026-12-05)

### Improvements

* Search engines now hear about each new release right away, so updated pages show up in search sooner
* Each page's last-updated date now reflects the actual release, not every rebuild of the site

## [2.2.0](https://github.com/rahmanhp/calcsss/compare/v2.1.1...v2.2.0) (2026-12-04)

### Features

* Calcsss now speaks ten languages: English, Bahasa Indonesia, 中文, हिन्दी, Español, Français, Português, Русский, 日本語 and Deutsch. Pick yours from the language menu in the top bar (or the menu on phones), and each language has its own link
* Crypto in Currency: switch between Fiat and Crypto to convert Bitcoin, Ethereum and eight other top coins, with prices that refresh every few minutes
* Pick a year in the calendar: tap the month title, then the year, to jump far ahead or back in a few taps
* The top bar now stays in view while you scroll, over a soft blur, so Changelog, Support and the language menu are always one tap away

### Improvements

* A smoother =: the calculation glides up into place and the answer rises in below it, on phones and tablets too. Backspace right after an answer plays it backwards, so you can fix the calculation straight away
* Answers always fit on one line: long ones shrink to fit your screen, and very long ones switch to short scientific notation, while history keeps the full value
* A cleaner mode bar: the orange marker is gone, and the selected mode is shown by its highlighted icon

### Bug Fixes

* Typing fast no longer leaves a digit or operator half-faded in the display
* Long dates in the Date mode now wrap neatly instead of running off the edge

## [2.1.1](https://github.com/rahmanhp/calcsss/compare/v2.1.0...v2.1.1) (2026-12-03)

### Bug Fixes

* Fullscreen now sits in the middle of the screen on tablets and phones
* On tall screens, fullscreen keeps the calculator's proportions and sits centred instead of stretching
* The menu on small screens closes when the window gets wider, so the page never stays stuck
* Typing while the menu is open no longer changes the calculation behind it

## [2.1.0](https://github.com/rahmanhp/calcsss/compare/v2.0.2...v2.1.0) (2026-12-03)

### Features

* Fullscreen: press F or the new button next to the mode name to hide everything but the calculator and history. Like a calculator app, it fills the height of your screen with bigger keys and no scrolling — press F, Esc or the same button to go back. It works on iPhone too

### Improvements

* Backspace is now a key right next to C in Standard and Scientific, so fixing a typo is one tap away; the ( ) key moved to the start of the memory row
* Bigger icons that are easier to tap on phones and tablets
* Icons fill in when you hover, press or select them, and stay outlined otherwise

## [2.0.2](https://github.com/rahmanhp/calcsss/compare/v2.0.1...v2.0.2) (2026-12-03)

### Improvements

* Behind-the-scenes upkeep: stricter checks on every change, so new versions stay reliable

## [2.0.1](https://github.com/rahmanhp/calcsss/compare/v2.0.0...v2.0.1) (2026-12-03)

### Bug Fixes

* Easier-to-read muted text: hints, history times, the footer and the calendar's weekday labels and days from other months are brighter
* The tables in each guide and the changelog can now be scrolled with the keyboard
* Screen readers now read the version badge the way it looks

## [2.0.0](https://github.com/rahmanhp/calcsss/compare/v1.0.1...v2.0.0) (2026-12-02)

### Features

* Three new modes next to Standard and Scientific: Convert (length, weight, temperature, area, volume, speed, data and time), Currency (daily reference rates that keep working offline) and Date (days between two dates, or add and subtract days, months and years)
* Switch modes from the new mode bar, or press Alt + 1 to 5
* Every mode now has its own page and link, with a short guide and answers to common questions below the calculator
* See the answer while you type: a live preview shows the result before you press =
* Search your history, filter it by Pinned or Today, and pin the calculations you want to keep
* The version and release date now sit next to the logo — click them to see what's new

### Improvements

* A new dark look with cleaner icons and a calmer layout
* One smart bracket key opens and closes brackets for you, and Backspace now sits in the display
* Pick dates from a new calendar that starts on Monday: jump between months, choose a month from a list, or tap Today — on phones it opens from the bottom of the screen
* History is grouped by day, and long results shrink to fit
* On tablets and phones, Changelog and Support move into a menu
* The light theme, Send Feedback and the top-bar search have been removed

## [1.0.1](https://github.com/rahmanhp/calcsss/compare/v1.0.0...v1.0.1) (2026-11-29)

### Bug Fixes

* Fixed the copy button briefly showing "Copied" for a new result you hadn’t copied yet

## [1.0.0](https://github.com/rahmanhp/calcsss/compare/v0.3.0...v1.0.0) (2026-11-29)

### Features

* A fresh, simpler look: on larger screens the calculator and your history now sit side by side, with history always in view
* On tablets and phones, history opens in a sheet that slides up from the bottom — drag it down, tap outside, or press Escape to close it
* The calculator now follows your light or dark theme
* Send Feedback, Changelog, and Support This moved to the top bar (they stay at the bottom on phones)

### Bug Fixes

* Fixed an old result staying on screen and overlapping the new expression after reusing a history value, Ans, or memory
* Escape now closes the changelog and the history sheet instead of clearing the calculator, and typing no longer leaks into the calculator while they are open
* Fixed tooltips popping up after closing a sheet on touch devices or getting cut off at the edge of the screen

## [0.3.0](https://github.com/rahmanhp/calcsss/compare/v0.2.1...v0.3.0) (2026-08-26)

### Under the Hood

* Made version-bump detection more reliable, so a release always lands on the correct version number even when a commit message isn't perfectly formatted
* Simplified the release process into two clearer, safer steps — versioning and deployment no longer happen in one long chain, so a hiccup in one doesn't affect the other
* Switched to a better-maintained tool for handling releases and version history

## [0.2.1](https://github.com/rahmanhp/calcsss/compare/v0.2.0...v0.2.1) (2026-08-26)

### Under the Hood

* Version housekeeping — no functional changes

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
