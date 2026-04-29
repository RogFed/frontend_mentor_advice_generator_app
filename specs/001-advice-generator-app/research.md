# Research: Advice Generator App

**Feature**: `001-advice-generator-app`
**Phase**: 0 — Pre-design research
**Date**: 2026-04-28

---

## 1. Advice Slip API — Contract & Behaviour

### Decision
Use the public Advice Slip API at `https://api.adviceslip.com/advice` via native `fetch`.

### Rationale
- No authentication required; no API key to manage.
- Supports CORS for browser requests — confirmed in API documentation and spec assumption.
- Native `fetch` is sufficient; no wrapper library needed (YAGNI, constitution principle V).

### Response shape (confirmed)
```json
{
  "slip": {
    "id": 117,
    "advice": "Never regret anything that made you smile."
  }
}
```

### Known behaviours
- **Caching**: The API caches responses by default. Repeated requests within a short time window may return the same slip. Fix: append `?_=${Date.now()}` as a cache-busting query parameter. This is a query-string trick that does not affect the API logic.
- **HTTP errors**: `fetch` only rejects on network-level failures. Non-OK HTTP responses (e.g., 429, 500) are _not_ automatic rejections; `response.ok` must be checked explicitly.
- **Malformed responses**: If the API returns an unexpected JSON shape (missing `slip`, missing `advice`), the service layer must detect and surface this as an error rather than passing `undefined` into the UI.

### Alternatives considered
- **axios / ky**: Rejected. Native `fetch` covers all requirements. Adding a library conflicts with constitution principle V (simplicity, YAGNI) and principle II (minimise dependencies).
- **Polling / WebSocket**: Not applicable. Advice is fetched on demand only.

---

## 2. State Machine Design

### Decision
Represent async fetch state with a discriminated union type rather than independent `isLoading`/`error` boolean flags.

### Rationale
Boolean flags allow impossible states (e.g., `isLoading: true` AND `isError: true`). A discriminated union makes the state space explicit and exhaustive, eliminating undefined rendering branches.

### State shape
```typescript
type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

interface AdviceState {
  status: FetchStatus;
  slip: AdviceSlip | null;   // last successfully fetched slip (persists across refreshes)
  error: string | null;       // human-readable error (null when no error)
}
```

`slip` is intentionally never cleared back to `null` after the first successful fetch. This lets the UI distinguish:
- **Initial load**: `status === 'loading' && slip === null` → show loading spinner in card area.
- **Refresh**: `status === 'loading' && slip !== null` → keep card visible, show loading near button.
- **Initial-load error**: `status === 'error' && slip === null` → show error in card area.
- **Refresh error**: `status === 'error' && slip !== null` → keep card visible, show error below.

### Alternatives considered
- **Separate `isRefreshing` flag**: Redundant — derivable from `slip !== null && status === 'loading'`.
- **React Query / SWR**: Rejected. They are external libraries; local `useState` + `useEffect` (or `useCallback`) covers the requirements cleanly. Constitution principle V (simplicity) and principle II (vanilla only).

---

## 3. Custom Hook Architecture

### Decision
Encapsulate all fetch logic in a single `useAdvice()` custom hook. Components receive `state` and `fetchAdvice` only.

### Rationale
- Separates data concerns from presentation (constitution principle V).
- Makes the hook independently testable with `renderHook`.
- Components stay pure: they only render based on props/state they receive.

### Hook signature
```typescript
function useAdvice(): {
  state: AdviceState;
  fetchAdvice: () => Promise<void>;
}
```

The hook calls `fetchAdvice` once on mount (initial auto-fetch, FR-001) via `useEffect`.

### Alternatives considered
- **Fetch logic inline in App component**: Rejected. Violates separation of concerns (constitution principle V); harder to test.
- **Context + Provider for advice state**: Rejected. Only one component tree consumes advice state; context adds indirection without benefit. YAGNI.

---

## 4. CSS Architecture

### Decision
CSS Modules for component-scoped styles + a global `tokens.css` file for CSS custom properties (design tokens).

### Rationale
- CSS Modules prevent class name collisions and scope styles to their component — no leakage (constitution principle II).
- Global `tokens.css` with `:root` custom properties provides a single point of truth for the design system. Swapping the visual design (FR-010) requires only changing `tokens.css` and/or overriding variables per component — no structural component changes.
- Rsbuild supports CSS Modules natively; no additional plugin needed.
- Mobile-first media queries use `min-width` breakpoints (constitution principle III).

### Token categories (initial placeholders, to be overridden by design guide)
- **Colour**: `--color-bg`, `--color-surface`, `--color-text-primary`, `--color-text-accent`, `--color-error`, `--color-button`
- **Typography**: `--font-size-label`, `--font-size-advice`, `--font-weight-normal`, `--font-weight-bold`
- **Spacing**: `--space-xs`, `--space-sm`, `--space-md`, `--space-lg`, `--space-xl`
- **Border radius**: `--radius-card`, `--radius-button`
- **Breakpoints** (used in media queries, not as custom properties): `480px`, `768px`, `1024px`

### Alternatives considered
- **Inline styles**: Rejected. No design-token support; hard to override.
- **Global class-based CSS**: Rejected. Risk of naming collisions across components; no scoping.
- **Tailwind CSS**: Rejected. External styling library; violates constitution principle II.

---

## 5. Component Decomposition

### Decision
Four presentational components + one stateful root integration component (`App`).

### Component list

| Component | Responsibility |
|-----------|----------------|
| `AdviceCard` | Displays slip number label + advice text; wraps content in `aria-live="polite"` region |
| `AdviceButton` | Icon-only `<button>` with `aria-label="Get new advice"`; disabled when `status === 'loading'` |
| `LoadingSpinner` | Visual loading indicator; used in card area (initial) and near button (refresh) |
| `ErrorMessage` | Renders human-readable error string; uses `role="alert"` (implicit `aria-live="assertive"`) |
| `App` | Composes all components; owns `useAdvice` hook; routes state to correct child positions |

### Rationale
- Each component has one clear responsibility (constitution principle V, ~150-line cap).
- `AdviceCard` is always rendered once advice is available; `LoadingSpinner` and `ErrorMessage` are conditionally rendered alongside it during refresh states.

### Alternatives considered
- **Single monolithic `AdviceWidget` component**: Rejected. Violates single-responsibility and makes individual testing harder.
- **Separate `AdviceSlipNumber` and `AdviceText` components**: Rejected. Over-decomposition for content that is always co-located. YAGNI.

---

## 6. Accessibility Implementation

### Decision
- **`aria-live="polite"`** on the advice content region (`AdviceCard`) — announces new advice to screen readers when content changes.
- **`role="alert"`** on `ErrorMessage` — equivalent to `aria-live="assertive"`, announces errors immediately without requiring an explicit `aria-live` attribute.
- **`aria-label="Get new advice"`** on `AdviceButton`; `aria-hidden="true"` on the icon element.
- **`aria-disabled="true"` + `disabled`** on `AdviceButton` while loading.
- **Visible focus outline** on all interactive elements — not suppressed.
- **Semantic HTML**: `<main>`, `<section>`, `<button>`, heading hierarchy respected.

### Alternatives considered
- **`aria-live="assertive"` for advice updates**: Rejected. Disruptive; `polite` is the correct choice for non-critical content updates (Q2 clarification).
- **Focus move to card after fetch**: Rejected. Unpredictable behaviour across screen readers; `aria-live` is the standard pattern.

---

## 7. Testing Strategy

### Decision
- **Service layer** (`adviceService`): Unit tests with mocked `fetch` via `vi.fn()` (Rstest uses Vitest-compatible API).
- **Custom hook** (`useAdvice`): Tests with `renderHook` from `@testing-library/react`; mock `adviceService`.
- **Components** (`AdviceCard`, `AdviceButton`, `ErrorMessage`, `LoadingSpinner`): Smoke tests verifying render output and key accessible attributes.
- **Integration** (`App`): Render `App` with mocked fetch; verify full state transitions (loading → success, loading → error, retry).

### Rationale
- Tests are co-located by domain (services, hooks, components) inside `tests/` following existing project conventions.
- Mocking `adviceService` in hook tests decouples hook behaviour from real network calls.

### Alternatives considered
- **E2E tests (Playwright)**: Not in scope. No Playwright dependency; integration tests at the React level are sufficient for this scale.
