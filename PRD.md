# Project Requirements Document — Calcsss

## 1. Overview

Calcsss is a web-based calculator built as a personal playground project to sharpen coding and design skills. This project is not intended to be groundbreaking — since similar apps already exist — but is built with close attention to interaction and motion design detail.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | CSS Modules with a global token system |
| Animation | GSAP |
| Theming | Light/Dark mode |
| Storage | Browser LocalStorage (no backend) |
| Hosting | Vercel |
| Design | Figma |

## 3. Scope

MVP covers two calculator modes:

- **Standard Calculator** — basic operations (add, subtract, multiply, divide, percentage, etc.)
- **Scientific Calculator** — advanced operations (sin, cos, tan, log, ln, √, x², xʸ, π, e, etc.)

Core logic (parser/evaluator) is shared between both modes; scientific mode adds operations on top of the same core.

## 4. Functional Requirements

### 4.1 Input Behavior
- The calculation field has an **active listener by default** — as soon as the page loads, the field is ready to receive input without requiring the user to manually click/focus first.
- Input can be done through **two equivalent methods**:
  - Physical keyboard (typing directly)
  - Clicking buttons on the calculator UI
- Both input methods write to the same expression.

### 4.2 Evaluation Behavior
- **Lazy evaluation**: while the user types/clicks, the display only shows the raw expression (e.g. `12 + 8 * 2`) — not yet calculated.
- The result only appears after the user presses `=` (either by click or the Enter key on keyboard).
- No live/real-time calculation in this MVP (out of scope, to keep complexity controlled).
- **Continuation after result**: pressing a binary operator (+, −, ×, ÷) or power (x^y) right after a result is shown continues the calculation from that result (e.g. `5+3=` → `8`, then `+2=` → `10`). Pressing a digit or function instead starts a fresh expression.
- **Percent semantics**: `%` is relative when directly combined with + or − (e.g. `50+10%` = `55`, i.e. 10% of the left-hand value). Combined with × or ÷, or used standalone, `%` is a flat divide-by-100 (e.g. `200×10%` = `20`).

### 4.3 Mode Switching
- User can switch between Standard ↔ Scientific mode.
- *(Transition behavior detail between modes — including its effect on layout and animation — still to be defined.)*

### 4.4 History
- Calculation results are saved to the user's LocalStorage (no backend/database).
- **Layout (v1, 1.0.0)**: two-column layout — calculator column on the left (456px panel), history column on the right filling the remaining width. History is always visible above 768px, so there is no show/hide toggle.
- **Data structure & limit**: each entry stores `expression`, `result`, `id`, and `timestamp`; capped at the 25 most recent entries, newest first.
- **Display format**: relative time (e.g. "5 minutes ago") with full timestamp available; entries can be reused to repopulate the active expression.
- **Responsive behavior (tablet & mobile, ≤768px)**: a single calculator column. The history-icon button on the Calculator panel opens History in a bottom sheet (modal, about 85% of the viewport height). The sheet closes via its close button, dragging it down, tapping the backdrop, pressing Escape, or reusing an entry. Calculator keyboard shortcuts are paused while any modal is open.

### 4.5 Theming
- Supports Light/Dark mode.
- **Toggle mechanism**: three-state cycle (System → Light → Dark) via a single navbar control; resolved theme derived from `prefers-color-scheme` when in System mode.
- **Default**: System, applied with a zero-flash inline script before hydration to avoid theme mismatch on load.

## 5. Non-Functional / Technical Considerations

- **Order of operations**: calculations must follow standard math rules (PEMDAS), including parentheses handling.
- **Floating point precision**: needs handling for JavaScript floating point precision issues, especially relevant in scientific mode.
- **Angle unit (scientific mode)**: defaults to degrees; user can toggle to radians via the Deg/Rad button in Scientific mode.
- **Layout**: one-page app shell — navbar, main area, footer. The main area is exactly as tall as the calculator panel (Standard and Scientific are both 630px), and the history column matches that height and scrolls internally, so there is no empty space under the calculator. On screens taller than the content, the remaining space sits below the footer as plain page background; on shorter screens the page scrolls. Send Feedback / Changelog / Support This live in the navbar (footer on ≤425px); the footer shows no version number — the version is only shown in the changelog.

## 6. Out of Scope (MVP)

- Live/real-time calculation while typing (a settings toggle for this is acknowledged as a concept, but intentionally left out of MVP to keep scope controlled)
- Backend/database (server-side storage, cross-device sync, etc.)

## 7. Open Questions / To Be Defined

- PWA manifest (installability, icons, theme-color) — shipped in v0.0.3 (`manifest.ts`), no longer open

---
*This document will continue to be updated as the project progresses.*
