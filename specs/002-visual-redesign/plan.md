# Implementation Plan: Visual Redesign

**Branch**: `002-visual-redesign` | **Date**: 2026-04-29 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/002-visual-redesign/spec.md`

## Summary

Update the presentation layer of the Advice Generator App to match the design mockups provided in `/design` and the values specified in `style-guide.md`. All changes are confined to CSS files, one TSX component (`AdviceCard.tsx` — add divider markup), and the global token file. No JavaScript logic, hooks, services, or tests are modified.

## Technical Context

**Language/Version**: TypeScript 6.0.3 / React 19.2.5 / Bun 1.3.12
**Styling**: Vanilla CSS Modules + global `tokens.css` (no new dependencies)
**Design Sources**: `style-guide.md` (authoritative), `design/*.jpg` (visual acceptance), `src/images/*.svg` (assets)
**Figma**: Unavailable in this session (MCP not surfaced to agent). Token values derived from `style-guide.md`.
**Testing**: No test changes. All 36 existing tests must continue to pass.

## Constitution Check

| Principle | Check | Status |
|-----------|-------|--------|
| I. Modern React & TypeScript | Only presentation changes; component structure unchanged | ✅ PASS |
| II. Vanilla CSS Styling System | CSS Modules + updated `tokens.css`; no new CSS libraries | ✅ PASS |
| III. Responsive Design First | Mobile-first; existing breakpoints preserved; 320–1440px range | ✅ PASS |
| IV. Accessibility (WCAG 2.1 AA) | All aria attributes preserved; contrast ratio maintained | ✅ PASS |
| V. Component Reusability & Separation of Concerns | Token changes isolated to `tokens.css`; divider is self-contained markup | ✅ PASS |

## Design Token Contract

All colour values sourced from `style-guide.md`. HSL is the canonical format.

| Token | Current Value | Target Value | Source |
|-------|--------------|--------------|--------|
| `--color-bg` | `#1b1d26` | `hsl(218, 23%, 16%)` | Blue 950, style-guide |
| `--color-surface` | `#2b2d3a` | `hsl(217, 19%, 24%)` | Blue 900, style-guide |
| `--color-text-primary` | `#cee3e9` | `hsl(193, 38%, 86%)` | Blue 200, style-guide |
| `--color-text-accent` | `#52ffa8` | `hsl(150, 100%, 66%)` | Green 300, style-guide |
| `--color-button` | `#52ffa8` | `hsl(150, 100%, 66%)` | Green 300, style-guide |
| `--color-button-hover` | `#bef0d5` | **Removed** | Replaced by glow token |
| `--color-button-glow` | *(absent)* | `hsl(150, 100%, 66%)` | Green 300, active-states.jpg |
| `--font-size-advice` | `1.5rem` | `1.75rem` | 28px, style-guide Body Copy |
| `--radius-card` | `0.625rem` | `0.9375rem` | 15px, PNG mockups |

## File-by-File Change Map

### `src/styles/tokens.css`
- Add `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@800&display=swap')` at top
- Replace all hex colour values with HSL per token contract table
- Remove `--color-button-hover`, add `--color-button-glow`
- Update `--font-size-advice: 1.75rem`
- Update `--radius-card: 0.9375rem`

### `src/components/AdviceCard/AdviceCard.tsx`
- Import `pattern-divider-desktop.svg` and `pattern-divider-mobile.svg` from `../../images/`
- Add `<div className={styles.divider}>` containing a `<picture>` element after the advice `<p>`
- `<source media="(min-width: 768px)" srcSet={dividerDesktop} />`
- `<img src={dividerMobile} alt="" />`

### `src/components/AdviceCard/AdviceCard.module.css`
- Add `margin: 0 0 var(--space-xl)` to `.advice` (space before divider)
- Add `.divider { display: flex; justify-content: center; }` and `.divider img { width: 100%; display: block; }`
- Remove the `480px` breakpoint font-size override (now handled by the token value directly)
- Keep `768px` breakpoint for desktop card padding

### `src/components/AdviceButton/AdviceButton.tsx`
- Add import: `import iconDice from '../../images/icon-dice.svg'`
- Replace `src="/icon-dice.svg"` with `src={iconDice}` on the `<img>` element

### `src/components/AdviceButton/AdviceButton.module.css`
- Change `.button` `transition` from `background-color 0.2s ease` to `box-shadow 0.2s ease`
- Replace `.button:hover:not(:disabled) { background-color: ... }` with `box-shadow: 0 0 2rem var(--color-button-glow)`

### `src/App.css`
- Replace hardcoded `font-family` with `var(--font-family-base)`
- Replace hardcoded `background-image: linear-gradient(...)` with `background-color: var(--color-bg)`
- Remove unused `.content` rules (leftover from scaffold, not referenced in `App.tsx`)

## Asset Integration

| Asset | Location | Used in |
|-------|----------|---------|
| `icon-dice.svg` | `src/images/icon-dice.svg` | `AdviceButton.tsx` (in scope — import as ES module) |
| `pattern-divider-mobile.svg` | `src/images/pattern-divider-mobile.svg` | `AdviceCard.tsx` (in scope) |
| `pattern-divider-desktop.svg` | `src/images/pattern-divider-desktop.svg` | `AdviceCard.tsx` (in scope) |

SVGs in `src/images/` are imported as ES modules (Rsbuild handles SVG bundling). No `public/` copy is needed.

## Responsive Strategy

| Breakpoint | Behaviour |
|------------|-----------|
| 320px–767px | Mobile layout; `pattern-divider-mobile.svg` shown |
| 768px+ | Desktop card padding; `pattern-divider-desktop.svg` shown |
| 1440px | Full-width page; card centred at `max-width: 33.75rem` |

## Project Structure (unchanged)

```text
src/
├── App.css                          ← update body styles
├── styles/
│   └── tokens.css                   ← update token values + add font import
└── components/
    ├── AdviceCard/
    │   ├── AdviceCard.tsx            ← add divider markup
    │   └── AdviceCard.module.css     ← add divider styles, update advice margin
    └── AdviceButton/
        ├── AdviceButton.tsx          ← import icon-dice.svg as ES module
        └── AdviceButton.module.css   ← glow hover
```
