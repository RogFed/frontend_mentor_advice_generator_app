# Implementation Plan: Advice Generator App

**Branch**: `001-advice-generator-app` | **Date**: 2026-04-28 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-advice-generator-app/spec.md`

## Summary

Build a single-page React + TypeScript web application that fetches random advice slips from the public Advice Slip API and displays them to the user. On initial load the application auto-fetches a slip; a button lets the user request a new one. All async states (loading, success, error) are handled with local React state via a custom hook (`useAdvice`). Styles use vanilla CSS Modules with global CSS custom properties for design tokens. The app is fully responsive (mobile-first) and meets WCAG 2.1 AA.

## Technical Context

**Language/Version**: TypeScript 6.0.3 / React 19.2.5 / Bun 1.3.12
**Primary Dependencies**: Rsbuild 1.7.5 (build + dev server), Biome 2.4.12 (lint/format), Rstest 0.8.5 + @testing-library/react 16.3.2 + happy-dom (testing); native `fetch` (no HTTP library)
**Storage**: N/A — no persistence; all state is ephemeral per session
**Testing**: Rstest (Vitest-compatible); `@testing-library/react` with `renderHook`; `happy-dom` environment; `@testing-library/jest-dom` matchers
**Target Platform**: Modern evergreen browsers (Chrome, Firefox, Safari, Edge)
**Project Type**: Single-page web application (client-side only)
**Performance Goals**: Advice visible ≤3 s on initial load (SC-001); loading indicator visible ≤100 ms of fetch start (SC-003)
**Constraints**: Vanilla CSS only (no external styling frameworks); WCAG 2.1 AA; responsive at 320px / 768px / 1440px; icon asset referenced from `public/`, not embedded
**Scale/Scope**: 1 screen, 1 API endpoint, 5 components, 1 custom hook, 1 service function

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design — still passes.*

| Principle | Check | Status |
|-----------|-------|--------|
| I. Modern React & TypeScript | Functional components + hooks throughout; strict TS; `useState`/`useEffect` for state | ✅ PASS |
| II. Vanilla CSS Styling System | CSS Modules + global `tokens.css`; no external CSS library | ✅ PASS |
| III. Responsive Design First | Mobile-first `min-width` media queries; `rem`/`%`/`clamp()`; tested at 320/768/1440px | ✅ PASS |
| IV. Accessibility (WCAG 2.1 AA) | `aria-live="polite"` on advice region; `role="alert"` on errors; `aria-label` on icon button; keyboard-operable | ✅ PASS |
| V. Component Reusability & Separation of Concerns | `adviceService` → `useAdvice` → components; each file has one responsibility; all components ≤~80 lines | ✅ PASS |

**No gate failures. No complexity violations to justify.**

## Project Structure

### Documentation (this feature)

```text
specs/001-advice-generator-app/
├── plan.md              # This file
├── research.md          # Phase 0 — API behaviour, state machine, CSS architecture, testing strategy
├── data-model.md        # Phase 1 — AdviceSlip entity, AdviceState, state transitions, error messages
├── quickstart.md        # Phase 1 — dev setup, source layout, design token guide, icon setup
├── contracts/
│   └── advice-slip-api.md  # Phase 1 — Advice Slip API contract and mock patterns
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── index.tsx                    # Entry point (unchanged from scaffold)
├── App.tsx                      # Root: composes layout, owns useAdvice hook
├── App.module.css               # Root layout — centers card on all viewports
├── styles/
│   └── tokens.css               # Global CSS custom properties (design token placeholders)
├── types/
│   └── advice.ts                # AdviceSlip, AdviceState, FetchStatus — shared types
├── services/
│   └── adviceService.ts         # fetchRandomAdvice() — fetch wrapper + response validation
├── hooks/
│   └── useAdvice.ts             # useAdvice() — state machine, auto-fetch, fetchAdvice callback
└── components/
    ├── AdviceCard/
    │   ├── AdviceCard.tsx        # Slip number label + advice text; aria-live="polite"
    │   └── AdviceCard.module.css
    ├── AdviceButton/
    │   ├── AdviceButton.tsx      # Icon-only <button>; aria-label; disabled during loading
    │   └── AdviceButton.module.css
    ├── LoadingSpinner/
    │   ├── LoadingSpinner.tsx    # Animated spinner; accepts variant prop (card | button)
    │   └── LoadingSpinner.module.css
    └── ErrorMessage/
        ├── ErrorMessage.tsx      # Error string display; role="alert"
        └── ErrorMessage.module.css

public/
└── icon-dice.svg                # Button icon asset (to be provided separately)

tests/
├── rstest.setup.ts              # Existing: happy-dom + jest-dom setup
├── tsconfig.json
├── services/
│   └── adviceService.test.ts    # fetch mock — success, non-OK, network error, malformed
├── hooks/
│   └── useAdvice.test.ts        # renderHook — initial fetch, refresh, error, button-disabled
└── components/
    ├── AdviceCard.test.tsx       # Renders slip number + advice; aria-live present
    ├── AdviceButton.test.tsx     # Renders; disabled when loading; aria-label correct
    ├── ErrorMessage.test.tsx     # Renders message; role="alert" present
    ├── LoadingSpinner.test.tsx   # Renders without crash
    └── App.test.tsx              # Integration: auto-fetch → success; fetch → error; retry
```

**Structure Decision**: Single-project (Option 1 pattern). The project is a client-only SPA with no separate backend. All source lives under `src/`; tests mirror the source structure under `tests/`. No `backend/` or `frontend/` split needed.
