---
description: "Task list for Advice Generator App"
---

# Tasks: Advice Generator App

**Input**: Design documents from `specs/001-advice-generator-app/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/advice-slip-api.md ✅, quickstart.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths are included in all task descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the source layout and global CSS tokens so that all user story phases can proceed without structural conflicts.

- [ ] T001 Create directory structure: `src/types/`, `src/services/`, `src/hooks/`, `src/styles/`, `src/components/AdviceCard/`, `src/components/AdviceButton/`, `src/components/LoadingSpinner/`, `src/components/ErrorMessage/`, `tests/services/`, `tests/hooks/`, `tests/components/`
- [ ] T002 [P] Create global design token file `src/styles/tokens.css` with placeholder CSS custom properties for `--color-bg`, `--color-surface`, `--color-text-primary`, `--color-text-accent`, `--color-error`, `--color-button`, `--font-size-label`, `--font-size-advice`, `--font-weight-normal`, `--font-weight-bold`, `--space-xs`, `--space-sm`, `--space-md`, `--space-lg`, `--space-xl`, `--radius-card`, `--radius-button`
- [ ] T003 [P] Add `src/index.tsx` import of `./styles/tokens.css` so tokens are available globally (edit existing `src/index.tsx`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared TypeScript types and the service layer that all user stories depend on. No user story work can begin until these are done.

**⚠️ CRITICAL**: T004 (types) must complete before T005 (service) and all hook/component tasks.

- [ ] T004 Create shared TypeScript types in `src/types/advice.ts`: `AdviceSlip` interface (`id: number`, `advice: string`), `FetchStatus` type (`'idle' | 'loading' | 'success' | 'error'`), `AdviceState` interface (`status: FetchStatus`, `slip: AdviceSlip | null`, `error: string | null`), and `AdviceSlipApiResponse` interface (`slip: AdviceSlip`)
- [ ] T005 Implement `adviceService.ts` in `src/services/adviceService.ts`: export `fetchRandomAdvice(): Promise<AdviceSlip>` which calls `https://api.adviceslip.com/advice?_=${Date.now()}`, throws on `!response.ok`, validates the response JSON has `slip.id` (positive finite number) and `slip.advice` (non-empty string), and throws human-readable error strings for network failure / non-OK response / malformed response per `data-model.md` error message catalogue
- [ ] T005b [P] Create `ErrorMessage` component in `src/components/ErrorMessage/ErrorMessage.tsx`: accepts `message: string` prop; renders `<div role="alert" className={styles.error}><p>{message}</p></div>`; create `ErrorMessage.module.css` with placeholder token-based error colour styles. **Note**: `role="alert"` is semantically equivalent to `aria-live="assertive" aria-atomic="true"` — do not add `aria-live` separately; this satisfies FR-008.
- [ ] T006 [P] Write service unit tests in `tests/services/adviceService.test.ts`: (1) resolves with `AdviceSlip` on success, (2) throws network-error message on fetch rejection, (3) throws server-error message on non-OK HTTP response, (4) throws malformed-response message when `slip` field is missing or invalid, (5) URL includes `?_=` cache-busting param

**Checkpoint**: Types defined, service tested, `ErrorMessage` component created → hook and component work can begin in parallel.

---

## Phase 3: User Story 1 — Auto-Load Advice on Entry (Priority: P1) 🎯 MVP

**Goal**: On page load, the application automatically fetches and displays an advice slip (number + text) without any user interaction. A loading indicator appears while fetching; an error message appears if the fetch fails.

**Independent Test**: Open the app in a browser without clicking anything. Within 3 s a slip number labelled "ADVICE #N" and advice text are visible. Disable network and reload — an error message appears in the card area and no blank content or JS error occurs.

- [ ] T007 [US1] Implement `useAdvice()` custom hook in `src/hooks/useAdvice.ts`: initialise `AdviceState` with `{ status: 'idle', slip: null, error: null }`; expose `fetchAdvice: () => Promise<void>` that sets `status: 'loading'`, calls `adviceService.fetchRandomAdvice()`, on success sets `{ status: 'success', slip, error: null }`, on failure sets `{ status: 'error', error: message }` preserving current `slip`; call `fetchAdvice` once on mount via `useEffect`
- [ ] T008 [P] [US1] Create `AdviceCard` component in `src/components/AdviceCard/AdviceCard.tsx`: accepts `slip: AdviceSlip` prop; renders a `<div aria-live="polite">` region containing a labelled slip number (e.g. `<p>ADVICE #{slip.id}</p>`) and the advice text (`<p>{slip.advice}</p>`); create matching `AdviceCard.module.css` with placeholder token-based styles
- [ ] T009 [P] [US1] Create `LoadingSpinner` component in `src/components/LoadingSpinner/LoadingSpinner.tsx`: accepts `variant: 'card' | 'button'` prop (controls size/position); renders an animated spinner with `role="status"` and visually hidden `<span>Loading…</span>` for screen readers; create `LoadingSpinner.module.css` with CSS animation using only custom properties and `prefers-reduced-motion` override
- [ ] T010 [US1] Wire `App.tsx`: import `useAdvice`; render initial-load loading state (`status === 'loading' && slip === null` → show `<LoadingSpinner variant="card" />` in card area); render initial-load error state (`status === 'error' && slip === null` → show `<ErrorMessage message={state.error ?? 'Something went wrong.'} />` in card area — component available from T005b); render success state (`slip !== null` → show `<AdviceCard slip={slip} />`); replace `App.css` import with `App.module.css` and apply root centering layout
- [ ] T011 [P] [US1] Write hook tests in `tests/hooks/useAdvice.test.ts` using `renderHook`: (1) auto-fetches on mount and transitions to `success`, (2) sets `status: 'loading'` before service resolves, (3) transitions to `error` with message when service rejects, (4) `slip` persists in error state when previously loaded
- [ ] T012 [P] [US1] Write `AdviceCard` component test in `tests/components/AdviceCard.test.tsx`: renders slip number and advice text from props; container has `aria-live="polite"` attribute
- [ ] T013 [P] [US1] Write `LoadingSpinner` component test in `tests/components/LoadingSpinner.test.tsx`: renders without crash for both variants; has `role="status"`

---

## Phase 4: User Story 2 — Request New Advice (Priority: P1)

**Goal**: A button lets the user fetch a new advice slip. While fetching, the button is disabled and a loading indicator appears near it; the previous advice remains visible. On success the advice card updates.

**Independent Test**: With advice displayed, click the button. The previous advice stays visible, a spinner appears near the button, the button is disabled. On completion the advice card updates. Using keyboard only (Tab + Enter/Space) produces identical behaviour.

- [ ] T014 [US2] Create `AdviceButton` component in `src/components/AdviceButton/AdviceButton.tsx`: accepts `onClick: () => void` and `isLoading: boolean` props; renders `<button aria-label="Get new advice" disabled={isLoading} onClick={onClick}>`; inside renders `<img src="/icon-dice.svg" alt="" aria-hidden="true" />`; when `isLoading` also renders `<LoadingSpinner variant="button" />` adjacent to the button; create `AdviceButton.module.css` with token-based styles
- [ ] T015 [US2] Update `App.tsx` to handle the refresh state: add `<AdviceButton onClick={fetchAdvice} isLoading={status === 'loading'} />` below the card area; wire refresh-loading display (`status === 'loading' && slip !== null` → advice card stays visible, spinner appears inside `AdviceButton`); wire refresh-error display (`status === 'error' && slip !== null` → advice card stays visible, `ErrorMessage` shown below card)
- [ ] T016 [P] [US2] Write `AdviceButton` component test in `tests/components/AdviceButton.test.tsx`: renders; has correct `aria-label`; is disabled when `isLoading={true}`; calls `onClick` when clicked; `<img>` has `aria-hidden="true"`
- [ ] T017 [P] [US2] Write `App` integration test in `tests/components/App.test.tsx`: mock `fetchRandomAdvice`; (1) advice displays after initial fetch; (2) button click triggers new fetch and card updates; (3) button is disabled while fetch in progress; (4) loading spinner visible during refresh; (5) previous advice visible during refresh

---

## Phase 5: User Story 3 — Graceful Error Handling (Priority: P2)

**Goal**: Verify and complete error display wiring for both failure paths. The `ErrorMessage` component exists from T005b (Phase 2). This phase confirms both error-display positions are correctly wired in `App.tsx`, that the error clears on retry, and that integration tests cover all error scenarios.

**Independent Test**: Mock a fetch failure. On page load verify error message appears in card area and button is present. Click retry — fetch is attempted again. With advice displayed, mock failure, click button — previous advice stays, error appears below card, button accessible.

- [ ] T018 [US3] Verify and harden initial-load error display in `App.tsx`: confirm `<ErrorMessage message={state.error ?? 'Something went wrong.'} />` renders in the card area when `status === 'error' && slip === null`; confirm the advice button is rendered and accessible alongside the error message so the user can retry (FR-007)
- [ ] T019 [US3] Complete refresh-error display in `App.tsx`: confirm `<ErrorMessage message={state.error ?? 'Something went wrong.'} />` renders *below* the `<AdviceCard>` (not replacing it) when `status === 'error' && slip !== null` (FR-006 refresh-failure path); confirm that `fetchAdvice()` in `useAdvice.ts` sets `error: null` at the start of each new fetch so stale error messages clear immediately when loading begins
- [ ] T020 [P] [US3] Write `ErrorMessage` component test in `tests/components/ErrorMessage.test.tsx`: renders message text; has `role="alert"`
- [ ] T021 [P] [US3] Extend `App` integration tests in `tests/components/App.test.tsx`: (1) initial-load failure shows error message in card area and button is visible; (2) refresh failure shows error below card while previous advice remains; (3) clicking retry after error triggers a new fetch and clears error on success

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Responsive layout, accessibility audit, and Biome compliance. These concern the full application rather than any single user story.

- [ ] T022 Apply responsive layout in `src/App.module.css`: center the advice card on all viewport widths using CSS Grid/Flexbox; use `rem`/`%`/`clamp()` — no fixed pixel widths; apply mobile-first `min-width` media queries at `480px`, `768px`, and `1024px`; import `src/styles/tokens.css` ensures tokens are available
- [ ] T023 [P] Apply responsive styles to components: update `AdviceCard.module.css` (font sizes, padding using tokens), `AdviceButton.module.css` (button size, icon size), `LoadingSpinner.module.css` (size variant via CSS custom property or class), `ErrorMessage.module.css` (spacing, colour) — all using token variables, mobile-first
- [ ] T024 [P] Accessibility audit and fixes: (1) verify keyboard tab order reaches the button; (2) verify `<main>` landmark wraps page content in `App.tsx`; (3) verify `aria-live="polite"` on `AdviceCard` root element; (4) verify `role="alert"` on `ErrorMessage`; (5) verify `aria-label="Get new advice"` and `disabled` state on `AdviceButton`; (6) verify focus ring is visible on the button (not suppressed in CSS); (7) add `aria-label` or `<title>` to the SVG spinner if it is inline
- [ ] T025 [P] Run `bun run check` and resolve all Biome lint/format errors across all new and modified files; confirm `bun run test` passes with no failures; confirm `bun run build` produces a clean production build

---

## Dependencies

```
T001 (dirs) ──► T002 (tokens) ──► T003 (import tokens)
T001 ──► T004 (types) ──► T005 (service) ──► T006 (service tests)
                                           ──► T007 (useAdvice hook)
                T004 ──► T005b (ErrorMessage component)  ← moved to Foundational
                T004 ──► T008 (AdviceCard)
                T004 ──► T009 (LoadingSpinner)
T005, T005b, T007, T008, T009 ──► T010 (App wiring US1)
T010 ──► T011 (hook tests)
T008 ──► T012 (AdviceCard tests)
T009 ──► T013 (LoadingSpinner tests)
T005b ──► T020 (ErrorMessage tests)  ← unblocked earlier
T010 ──► T014 (AdviceButton)
T014 ──► T015 (App wiring US2)
T014 ──► T016 (AdviceButton tests)
T015, T010 ──► T017 (App integration tests)
T010 ──► T018 (verify initial-load error display)
T015 ──► T019 (complete refresh-error display + error-clear-on-fetch)
T018, T019 ──► T021 (extended App integration tests)
T010, T015, T019 ──► T022 (responsive layout)
T022 ──► T023 (responsive component styles)
T022 ──► T024 (a11y audit)
T025 (Biome + test pass) — runs last, depends on all prior tasks
```

## Parallel Execution Examples

### After T004 completes (types ready)
Run simultaneously:
- T005 (service) + T008 (AdviceCard) + T009 (LoadingSpinner)

### After T005 + T007 + T008 + T009 complete (foundations ready)
Run simultaneously:
- T006 (service tests) + T010 (App US1 wiring) + T011 (hook tests) + T012 (AdviceCard tests) + T013 (LoadingSpinner tests)

### After T010 + T014 complete (US1 + button ready)
Run simultaneously:
- T015 (App US2 wiring) + T016 (AdviceButton tests) + T017 (App integration tests)

### After T015 + T018 complete (full flow ready)
Run simultaneously:
- T019 (verify error wiring) + T020 (ErrorMessage tests) + T021 (extended integration tests) + T022 (responsive layout)

---

## Implementation Strategy

**MVP scope** (deliver first): Phase 1 + Phase 2 + Phase 3 (T001–T013) — this covers User Story 1 in full: the application auto-fetches on load, shows the advice card, handles loading and error states.

**Increment 2**: Phase 4 (T014–T017) — adds the "Get new advice" button and refresh behaviour (User Story 2).

**Increment 3**: Phase 5 (T018–T021) — adds `ErrorMessage` component and full error-handling coverage (User Story 3).

**Final increment**: Phase 6 (T022–T025) — responsive polish, accessibility audit, Biome compliance.

---

## Task Summary

| Phase | Story | Tasks | Parallelizable |
|-------|-------|-------|----------------|
| 1 — Setup | — | T001–T003 | T002, T003 |
| 2 — Foundational | — | T004–T006 | T006 |
| 3 — User Story 1 (P1) 🎯 | US1 | T007–T013 | T008, T009, T011, T012, T013 |
| 4 — User Story 2 (P1) | US2 | T014–T017 | T016, T017 |
| 5 — User Story 3 (P2) | US3 | T018–T021 | T020, T021 |
| 6 — Polish | — | T022–T025 | T023, T024, T025 |
| **Total** | | **25 tasks** | **15 parallelizable** |
