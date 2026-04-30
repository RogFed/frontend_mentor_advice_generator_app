---
description: "Task list for Visual Redesign"
---

# Tasks: Visual Redesign

**Input**: Design documents from `specs/002-visual-redesign/`
**Prerequisites**: plan.md ✅, spec.md ✅
**Branch**: `002-visual-redesign`

**Organization**: Tasks are grouped by dependency. T001 blocks all others. T002–T005 are fully parallel. T006 runs last.

## Format: `[ID] [P?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on sibling tasks)
- Exact file paths are included in all task descriptions

---

## Phase 1: Token Foundation (Blocking)

**Purpose**: Establish correct token values before any component CSS references them. All component tasks depend on this phase being complete first.

- [ ] T001 Update `src/styles/tokens.css`:
  - Add `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@800&display=swap')` as the first line (before the `:root` block)
  - Replace `--color-bg: #1b1d26` → `hsl(218, 23%, 16%)` (Blue 950)
  - Replace `--color-surface: #2b2d3a` → `hsl(217, 19%, 24%)` (Blue 900)
  - Replace `--color-text-primary: #cee3e9` → `hsl(193, 38%, 86%)` (Blue 200)
  - Replace `--color-text-accent: #52ffa8` → `hsl(150, 100%, 66%)` (Green 300)
  - Replace `--color-button: #52ffa8` → `hsl(150, 100%, 66%)` (Green 300)
  - Remove `--color-button-hover: #bef0d5`
  - Add `--color-button-glow: hsl(150, 100%, 66%)`
  - Replace `--font-size-advice: 1.5rem` → `1.75rem`
  - Replace `--radius-card: 0.625rem` → `0.9375rem`

---

## Phase 2: Component & Layout Updates (Parallel — all depend on T001)

**Purpose**: Apply the updated tokens and design patterns to each component and the global body styles. All four tasks touch different files and can be executed simultaneously.

- [ ] T002 [P] Update `src/components/AdviceCard/AdviceCard.tsx`:
  - Add import: `import dividerDesktop from '../../images/pattern-divider-desktop.svg'`
  - Add import: `import dividerMobile from '../../images/pattern-divider-mobile.svg'`
  - After the advice `<p className={styles.advice}>` element, add:
    ```tsx
    <div className={styles.divider} aria-hidden="true">
      <picture>
        <source media="(min-width: 768px)" srcSet={dividerDesktop} />
        <img src={dividerMobile} alt="" />
      </picture>
    </div>
    ```

- [ ] T003 [P] Update `src/components/AdviceCard/AdviceCard.module.css`:
  - Add `margin: 0 0 var(--space-xl)` to `.advice` rule (bottom margin before divider)
  - Add new `.divider` rule: `display: flex; justify-content: center;`
  - Add `.divider img` rule: `width: 100%; display: block;`
  - Remove the `@media (min-width: 480px)` breakpoint block (font-size override now comes from the token; padding override moves to 768px breakpoint)
  - Update `@media` breakpoint from `480px` to `768px` for card padding override only

- [ ] T002b [P] Update `src/components/AdviceButton/AdviceButton.tsx`:
  - Add import: `import iconDice from '../../images/icon-dice.svg'`
  - Replace `src="/icon-dice.svg"` with `src={iconDice}` on the `<img>` element inside the button

- [ ] T004 [P] Update `src/components/AdviceButton/AdviceButton.module.css`:
  - Change `.button` `transition` value from `background-color 0.2s ease` → `box-shadow 0.2s ease`
  - Replace `.button:hover:not(:disabled) { background-color: var(--color-button-hover); }` with `{ box-shadow: 0 0 2rem var(--color-button-glow); }`

- [ ] T005 [P] Update `src/App.css`:
  - Replace `font-family: Inter, Avenir, Helvetica, Arial, sans-serif` → `font-family: var(--font-family-base)`
  - Replace `background-image: linear-gradient(to bottom, #020917, #101725)` → `background-color: var(--color-bg)`
  - Remove `color: #fff` (text colour is set per component via tokens)
  - Remove unused `.content`, `.content h1`, `.content p` rules (leftover scaffold, not used in `App.tsx`)

---

## Phase 3: Verification (Depends on T001–T005)

**Purpose**: Confirm no regressions in functionality, build output, and code style. Then perform a visual acceptance check against the PNG mockups.

- [ ] T006 Run verification:
  1. `bun run test` — all 36 tests must pass (SC-002)
  2. `bun run build` — clean production build, no errors (SC-007)
  3. `bun run check` — no Biome lint or format errors (SC-008)
  4. Visual check: open `bun run dev`, compare at 375px vs `design/mobile-design.jpg` and at 1440px vs `design/desktop-design.jpg`
  5. Hover check: hover the button and compare against `design/active-states.jpg` (glow, no background colour change)

---

## Dependencies

```
T001 (tokens) ──► T002 (AdviceCard.tsx — divider markup)
              ──► T002b (AdviceButton.tsx — icon ES module import)
              ──► T003 (AdviceCard.module.css — divider styles + margin)
              ──► T004 (AdviceButton.module.css — glow hover)
              ──► T005 (App.css — body styles)
T002, T002b, T003, T004, T005 ──► T006 (verification)
```

## Parallel Execution

### After T001 completes
Run simultaneously:
- T002 (AdviceCard.tsx) + T002b (AdviceButton.tsx) + T003 (AdviceCard.module.css) + T004 (AdviceButton.module.css) + T005 (App.css)

---

## Out of Scope

- Any `.ts` / hook / service / test file changes
- `specs/001-advice-generator-app/` documents — frozen

## Task Summary

| Phase | Tasks | Parallelizable |
|-------|-------|----------------|
| 1 — Token Foundation | T001 | No (blocker) |
| 2 — Component Updates | T002, T002b, T003–T005 | Yes (all 5) |
| 3 — Verification | T006 | No (runs last) |
| **Total** | **7 tasks** | **5 parallelizable** |
