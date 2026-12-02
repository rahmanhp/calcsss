# Testing — Calcsss

Testing approach is split into two: **automated** (unit tests via Vitest) and **manual** (checklist below).

## Automated (Vitest)

| Category | File |
|---|---|
| Calculation & button logic (pure token editing) | `src/app/_utils/__tests__/calculatorInput.test.ts` |
| Expression evaluation | `src/app/_utils/__tests__/calculatorEngine.test.ts` |
| Responsive breakpoint state | `src/app/_hooks/__tests__/useIsNarrowViewport.test.ts` |
| Memory (MC/MR/MS/M+/M−), Ans, Deg/Rad, INV mode | `src/app/_patterns/calculator/__tests__/Calculator.test.tsx` |
| Pointer Events pressed-state (shared hook) | `src/app/_hooks/__tests__/usePressableState.test.ts` |
| History entry reuse + per-entry pressed state (`HistoryEntryRow`), close button visibility | `src/app/_components/panel/__tests__/PanelHistory.test.tsx` |
| History bottom sheet open/close (render prop, Escape, backdrop, scroll lock) | `src/app/_components/sheet/__tests__/BottomSheet.test.tsx` |

Run:

```bash
npm run test
npm run test:watch
```

## Manual

### 1. Calculation (cross-check against unit tests)
All button behavior is already covered by the unit tests above. This manual check is only a sanity check on the rendered output (not re-deriving the logic):
- [ ] Standard mode: basic operations (+, −, ×, ÷), C, CE, Backspace, %, ±
- [ ] Scientific mode: x², x³, x^y, n!, √, 1/x, EXP
- [ ] Memory: MS stores a value → MR recalls it → MC clears it (MR/MC disabled while memory is empty)
- [ ] Ans appears after `=`, can be reused in a new expression
- [ ] Deg/Rad: `sin(90)` in Deg = `1`, gives a different result after switching to Rad
- [ ] INV: button labels change (`sin`→`sin⁻¹`, etc.), inverse function is applied on evaluation
- [ ] Live preview (2.0.0): `LIVE ≈ value` appears only for a valid expression, disappears after `=`, and is never saved to history
- [ ] Convert: each category converts both ways, swap exchanges units and values, Temperature handles negatives
- [ ] Currency: Frankfurter rates load at most once a day, the hint shows the API rate date ("Rates as of …"), offline falls back to saved rates labelled with their date
- [ ] Date — Difference: `1 Jan 2026 → 2 Dec 2026` = 11 months, 1 day (335 days); "Today" fills the current date
- [ ] Date — Add / Subtract: `2 Dec 2026 + 90 days` = Tue, 2 Mar 2027; month-end dates clamp correctly (31 Jan + 1 month = 28 Feb)

### 1b. Navigation & chrome (2.0.0)
- [ ] Mode rail: click, arrow keys and `Alt+1`…`Alt+5` switch modes; the panel header shows the selected mode name; the last mode is restored on reload
- [ ] Release badge shows `vX.Y.Z • D Mon YYYY` from `package.json` / `CHANGELOG.md`; tooltip says "Released today / yesterday / N days ago" on hover and keyboard focus only
- [ ] Release badge and Changelog link open the changelog dialog; Escape, X and backdrop close it
- [ ] No Send Feedback link, no navbar search, no theme toggle anywhere
- [ ] ≤768px: hamburger opens the menu (Changelog, Support This), icon turns into X, closes via X / Escape / outside tap / choosing an item, focus returns to the button; >768px shows the links inline; footer has no links
- [ ] History search (`/` focuses it), filters All / Pinned / Today, pin survives the 25-entry trim, empty state shows when there is no history

### 2. Animation (visual check, browser)
Reference duration: `MOTION_DURATION = 0.05s` (see `DisplayCalculator.tsx` / `PanelHistory.tsx`).
- [ ] Typing a new digit → token enters smoothly (fade + slide), no flash/jump
- [ ] Deleting a digit (Backspace/CE/C) → exits smoothly, remaining tokens don't shift oddly
- [ ] Switching between any of the 5 modes → panel content transition is smooth, the rail indicator moves without jumping
- [ ] Opening/closing the History bottom sheet (≤768px) → slides up/down, backdrop fades, no lag
- [ ] Starting a new expression after a result (digit, Ans, MR, reusing history) → the previous result leaves the display, nothing stays overlapped
- [ ] History overflow (>25 entries) → old entries get trimmed without visual glitches (Flip)
- [ ] Reusing an expression/result from History → highlight animation fires once, not doubled
- [ ] Resizing the viewport while an animation is running → doesn't break/freeze

### 3. Visual / design fidelity
Compare the browser render against the Figma design file **Calcsss**, per breakpoint:
- [ ] 1440px
- [ ] 1024px
- [ ] 768px
- [ ] 375px
- [ ] Colors, spacing, border-radius, typography match design tokens (dark only since 2.0.0)
- [ ] Icons are Lite Icons and match the Figma "⤷ Lite Icons" page

### 4. Touch behavior
Physical device or DevTools device emulation:
- [ ] Tapping calculator buttons is responsive, no delay/ghost click
- [ ] Press-and-hold doesn't get stuck in the `pressed` state (Pointer Events)
- [ ] Dragging the History bottom sheet down past ~96px closes it; a shorter drag snaps back

### 5. Responsive visual
Manually resize the browser window / use a real device:
- [ ] `Link` (incl. inside `LinkDialog`), `Snackbar`, mode rail buttons, unit pickers, and History `entryExpression`/`result` rows never stay stuck in pressed state after tap-and-drag-away
- [ ] Tooltip on `entryExpression`/`result` and other `TooltipTrigger` usages doesn't pop up on tap (only on hover or keyboard Tab focus)
- [ ] History `entryExpression`/`result` background feedback (`[data-pressed="true"]`) releases correctly, no stuck highlight after tap
