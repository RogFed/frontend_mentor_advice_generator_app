# Quickstart: Advice Generator App

**Feature**: `001-advice-generator-app`
**Date**: 2026-04-28

---

## Prerequisites

- **Bun** 1.3.12+
- Node-compatible browser (Chrome, Firefox, Safari — modern evergreen)
- Internet access (for the Advice Slip API)

---

## Setup

```bash
# Install dependencies
bun install

# Start development server (opens browser automatically)
bun run dev
```

The app is served at [http://localhost:3000](http://localhost:3000).

---

## Development Commands

| Command | Description |
|---------|-------------|
| `bun run dev` | Start dev server with HMR |
| `bun run build` | Production build (output: `dist/`) |
| `bun run preview` | Preview production build locally |
| `bun run test` | Run all tests (Rstest) |
| `bun run test:watch` | Run tests in watch mode |
| `bun run check` | Lint + format with Biome (run before committing) |
| `bun run format` | Format only |

---

## Source Layout

```
src/
├── index.tsx                  # Entry point
├── App.tsx                    # Root component — composes layout and useAdvice hook
├── App.module.css             # Root layout styles
├── styles/
│   └── tokens.css             # Global CSS custom properties (design tokens)
├── types/
│   └── advice.ts              # AdviceSlip, AdviceState, FetchStatus types
├── services/
│   └── adviceService.ts       # fetchRandomAdvice() — wraps fetch, validates response
├── hooks/
│   └── useAdvice.ts           # useAdvice() — state machine, auto-fetch on mount
└── components/
    ├── AdviceCard/
    │   ├── AdviceCard.tsx      # Slip number + advice text, aria-live="polite"
    │   └── AdviceCard.module.css
    ├── AdviceButton/
    │   ├── AdviceButton.tsx    # Icon-only button, aria-label, disabled during loading
    │   └── AdviceButton.module.css
    ├── LoadingSpinner/
    │   ├── LoadingSpinner.tsx  # Animated loading indicator
    │   └── LoadingSpinner.module.css
    └── ErrorMessage/
        ├── ErrorMessage.tsx   # Error display with role="alert"
        └── ErrorMessage.module.css
```

```
tests/
├── rstest.setup.ts            # Test environment setup (happy-dom, jest-dom matchers)
├── tsconfig.json
├── services/
│   └── adviceService.test.ts  # Unit tests with fetch mocks
├── hooks/
│   └── useAdvice.test.ts      # Hook tests via renderHook
└── components/
    ├── AdviceCard.test.tsx
    ├── AdviceButton.test.tsx
    ├── ErrorMessage.test.tsx
    ├── LoadingSpinner.test.tsx
    └── App.test.tsx            # Integration: full state-machine transitions
```

---

## Design Tokens

All visual values (colours, spacing, typography, border radius) are defined as CSS custom properties in `src/styles/tokens.css`. To apply a design system:

1. Edit `tokens.css` — override the `--color-*`, `--space-*`, and `--font-*` variables at `:root`.
2. No component source files need to change.

---

## Adding the Button Icon

The advice button uses an icon asset. Place the icon file in `public/` and reference it from `AdviceButton.tsx`:

```tsx
<img src="/icon-dice.svg" alt="" aria-hidden="true" />
```

Mark the `<img>` with `aria-hidden="true"` — the button's accessible name comes from `aria-label="Get new advice"` on the `<button>` element, not from the icon.

---

## Key Implementation Notes

- **Cache busting**: `adviceService` appends `?_=<Date.now()>` to every request to avoid the Advice Slip API's server-side caching.
- **Concurrent request prevention**: The button is `disabled` while `status === 'loading'`. No debounce or abort controller is needed — the state machine prevents overlapping requests.
- **No automatic retry**: All retries are user-initiated (button click). No exponential backoff or automatic reattempt logic.
- **Responsive breakpoints**: Mobile-first. Key breakpoints: `480px`, `768px`, `1024px`. All defined in component CSS Modules using `min-width` media queries.
- **Accessibility**: Run a keyboard-only navigation test before closing any feature. Verify `aria-live` announcement by using a screen reader (NVDA/VoiceOver) or the browser accessibility devtools.
