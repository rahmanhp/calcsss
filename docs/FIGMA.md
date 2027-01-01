# Figma

How the Calcsss Figma file is organised and when to update it.

## When

- **Every minor or patch release that changes the UI**: update the current major's screens ("Application"), foundations
  ("Foundations") and components ("Components") to match production, without being asked. Also update the `ReleaseBadge`
  text and `ListChangelog` (latest three releases).
- **Before a new major** (e.g. v2 → v3, which comes with a design revamp): the last release of the current major gets a
  snapshot before the new design work starts. Copy its production screens to the "Archive" page, following the layout and
  conventions already there (section naming, placement next to the frozen v1 screens), and detach every component instance
  so later component changes never alter them. Nobody needs to ask for it: notice the major bump and do it. v0 and v1 are
  already handled; ignore them.
- **A new major's design revamp** starts only when Rahman asks for it.

## The file

- Figma file "Calcsss" (key `Fb9sqpeuJdFcSEMIqiLhAJ`): v2 screens are on the "Application" page in
  the "Calcsss — Website v2 — *" sections. The former "Design System" page is split in two, both in the Lite file's
  doc format: "Foundations" (one "Foundations / <Name>" frame each for Color, Typography, Layout, Shapes, Elevation,
  Materials, Motion, Iconography, Logo, Imagery) and "Components" ("Components / Overview", "Components / Shared" for
  the logos, one "Components / Web / <Name>" frame per component). Main components live inside those frames: icons
  (Stroke/Solid variants) in "Foundations / Iconography", component sets in their own doc's Variants section. On each
  release, update the `ReleaseBadge` text and `ListChangelog` (latest three releases). 2.1.0 adds the
  "Calcsss — Website v2 — Fullscreen" section (full-height screens, including a 390×664 iPhone Safari Scientific frame; their PanelCalculator/Keypad are detached so keys can grow), the `KeyBackspace` component (regular key, first in the C row; `( )`
  starts `MemoryRow`), `ModeHeader` `Fullscreen=Off|On`, the full-panel `NavMenu` and the Fullscreen Enter/Exit icons; icon instances follow the Stroke/Solid state rule. v1 screens are frozen (detached)
  on "Archive"; v1 component docs and rejected concepts are on "Trash". Component property names
  match the planned code props. Code Connect is not available on the current Figma plan (Pro).
  2.2.0: `ModeRailItem` Active has no indicator; `DatePicker` adds `View=Years` (12-year page); `PanelCalculator`
  Currency variants have the Fiat | Crypto `Kind` chips plus `Mode=Currency Crypto`; the "Components / Web / LanguageMenu" doc holds
  `LanguageButton` (Default/Hover/Open, in the Laptop/Desktop navbar), `LanguageOption`, `LanguageMenu` and
  `NavMenuLanguage` (the language grid in `NavMenu`); the Globe icon is in "Foundations / Iconography". CJK/Hindi names use Noto
  Sans SC/JP/Devanagari in Figma. New desktop screens: Currency Crypto, Language menu open, Year picker open.
  `Navbar` has `Scrolled=Off|On` (On: black 72% + background blur 16, 1px #3D3D3D bottom border); the `Display`
  description documents the `=` / Backspace FLIP motion.
