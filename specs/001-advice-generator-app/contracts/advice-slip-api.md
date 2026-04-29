# Contract: Advice Slip API

**Type**: External HTTP API (consumed by the application; not exposed by it)
**Feature**: `001-advice-generator-app`
**Date**: 2026-04-28

---

## Overview

The application depends on the public Advice Slip JSON API to retrieve random advice. This document captures the expected contract so that the service layer can be written and tested against it, and so that a mock can be substituted in tests.

---

## Endpoint

| Property | Value |
|----------|-------|
| Method | `GET` |
| URL | `https://api.adviceslip.com/advice` |
| Authentication | None |
| CORS | Supported (browser requests allowed) |
| Cache behaviour | Server-side caching may repeat the same slip for rapid consecutive requests |
| Cache busting | Append `?_=<timestamp>` query param to force a fresh response |

**Full URL with cache busting**:
```
https://api.adviceslip.com/advice?_=1745845200000
```

---

## Request

```
GET /advice?_={timestamp} HTTP/1.1
Host: api.adviceslip.com
Accept: application/json
```

No request body. No required headers beyond `Accept`.

---

## Success Response

**Status**: `200 OK`
**Content-Type**: `application/json`

```json
{
  "slip": {
    "id": 117,
    "advice": "Never regret anything that made you smile."
  }
}
```

### Field definitions

| Field | Type | Description |
|-------|------|-------------|
| `slip.id` | integer | Unique identifier for the advice slip (shown as the slip number) |
| `slip.advice` | string | The advice text to display to the user |

---

## Error Responses

The API may return non-OK HTTP status codes. The application treats any non-`2xx` response as a failure.

| Status | Scenario |
|--------|----------|
| `429 Too Many Requests` | Rate limited |
| `500 Internal Server Error` | Server-side error |
| Any other non-2xx | Treated as error; human-readable message shown |

---

## Network Failures

If the `fetch` call itself rejects (e.g., DNS failure, no connectivity), the application catches the rejection and displays the network-error message. No automatic retry is performed.

---

## Application Contract (what the service layer MUST guarantee)

The `adviceService.fetchRandomAdvice()` function MUST:

1. Append `?_=<Date.now()>` to every request URL.
2. Reject (throw) if `response.ok` is `false`.
3. Parse the JSON body and validate the presence and types of `slip.id` (positive finite number) and `slip.advice` (non-empty string).
4. Throw a typed, human-readable error string for network failures, non-OK responses, and malformed responses.
5. Return a validated `AdviceSlip` object on success.
6. Never return `undefined`, `null`, or a partially-filled object.

---

## Mock Contract (used in tests)

```typescript
// Successful response mock
vi.spyOn(globalThis, 'fetch').mockResolvedValue(
  new Response(
    JSON.stringify({ slip: { id: 42, advice: 'Test advice.' } }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  )
);

// Network failure mock
vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

// Non-OK response mock
vi.spyOn(globalThis, 'fetch').mockResolvedValue(
  new Response('', { status: 500 })
);
```
