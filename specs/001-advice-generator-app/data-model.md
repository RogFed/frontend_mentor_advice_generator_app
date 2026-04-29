# Data Model: Advice Generator App

**Feature**: `001-advice-generator-app`
**Phase**: 1 — Design
**Date**: 2026-04-28

---

## Domain Entities

### AdviceSlip

Represents a single piece of advice returned by the Advice Slip API.

| Field | Type | Source | Constraints |
|-------|------|--------|-------------|
| `id` | `number` | API response (`slip.id`) | Positive integer; assigned by API; not user-controlled |
| `advice` | `string` | API response (`slip.advice`) | Non-empty string; max length not documented by API but assumed reasonable for display |

**TypeScript type**:
```typescript
interface AdviceSlip {
  id: number;
  advice: string;
}
```

**Validation rules**:
- `id` must be a finite positive number (guard against `NaN`, `Infinity`, `0`, negative values).
- `advice` must be a non-empty string after trimming whitespace.
- If either field is missing or invalid in the API response, the service layer treats the response as an error (malformed response) and does NOT pass the slip to the UI.

---

### AdviceState

Represents the current asynchronous state of the advice-fetching lifecycle within the application. Owned by the `useAdvice` custom hook.

| Field | Type | Initial value | Description |
|-------|------|---------------|-------------|
| `status` | `FetchStatus` | `'idle'` | Current lifecycle phase of the fetch operation |
| `slip` | `AdviceSlip \| null` | `null` | Last successfully fetched slip; persists across refreshes |
| `error` | `string \| null` | `null` | Human-readable error message; `null` when no error exists |

**TypeScript types**:
```typescript
type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

interface AdviceState {
  status: FetchStatus;
  slip: AdviceSlip | null;
  error: string | null;
}
```

**State transitions**:

```
idle
 └─(mount / auto-fetch triggered)──► loading
                                         ├─(success)──► success  (slip updated, error cleared)
                                         └─(failure)──► error    (slip unchanged, error set)

success
 └─(button click)──► loading
                         ├─(success)──► success  (slip updated, error cleared)
                         └─(failure)──► error    (slip preserved from last success)

error
 └─(button click)──► loading
                         ├─(success)──► success  (slip updated, error cleared)
                         └─(failure)──► error    (slip preserved if previously loaded)
```

**Derived UI conditions** (computed from state — not stored separately):

| UI Condition | Derivation |
|---|---|
| Initial load in progress | `status === 'loading' && slip === null` |
| Refresh in progress | `status === 'loading' && slip !== null` |
| Initial-load error | `status === 'error' && slip === null` |
| Refresh error | `status === 'error' && slip !== null` |
| Show advice card | `slip !== null` |
| Button disabled | `status === 'loading'` |

---

## API Response Envelope

Not stored in application state beyond parsing. Parsed once by `adviceService` and unwrapped into an `AdviceSlip`.

```typescript
interface AdviceSlipApiResponse {
  slip: AdviceSlip;
}
```

---

## Error Messages

Error messages are strings produced by `adviceService` and stored in `AdviceState.error`. They are never raw API error objects.

| Scenario | Message |
|---|---|
| Network failure | `'Could not reach the server. Check your connection and try again.'` |
| Non-OK HTTP response | `'The advice service returned an error. Please try again.'` |
| Malformed / empty response | `'Received an unexpected response. Please try again.'` |

These are defaults; the implementation may adjust wording as long as messages remain human-readable and free of technical detail (FR-006).
