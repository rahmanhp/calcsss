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

### 4.3 Mode Switching
- User can switch between Standard ↔ Scientific mode.
- *(Transition behavior detail between modes — including its effect on layout and animation — still to be defined.)*

### 4.4 History
- Calculation results are saved to the user's LocalStorage (no backend/database).
- **Layout**: two-box layout — calculator box on the left, calculation history box on the right.
- *(Detail on history data structure, entry limit, and display format — still to be defined.)*

### 4.5 Theming
- Supports Light/Dark mode.
- *(Toggle mechanism detail and default theme — still to be defined.)*

## 5. Non-Functional / Technical Considerations

- **Order of operations**: calculations must follow standard math rules (PEMDAS), including parentheses handling.
- **Floating point precision**: needs handling for JavaScript floating point precision issues, especially relevant in scientific mode.
- **Angle unit (scientific mode)**: needs a default decision between degrees vs radians for trigonometric functions.
- **Layout**: one-page view, height fit-content (not 100dvh/100vh) — needs to account for button grid size differences between Standard mode (more compact) and Scientific mode (larger), as well as the calculator + history two-box layout.

## 6. Out of Scope (MVP)

- Live/real-time calculation while typing (a settings toggle for this is acknowledged as a concept, but intentionally left out of MVP to keep scope controlled)
- Backend/database (server-side storage, cross-device sync, etc.)

## 7. Open Questions / To Be Defined

- UI transition behavior detail when switching modes (Standard ↔ Scientific)
- History data structure & limits in LocalStorage
- Default angle unit for scientific mode (degrees/radians)
- Theming (light/dark) toggle mechanism and default state

---
*This document will continue to be updated as the project progresses.*
