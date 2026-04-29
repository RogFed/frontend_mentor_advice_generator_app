# Feature Specification: Advice Generator App

**Feature Branch**: `001-advice-generator-app`
**Created**: 2026-04-28
**Status**: Draft
**Input**: User description: "Build an Advice Generator web application that integrates with the Advice Slip API to retrieve and display random advice slips to the user."

## Clarifications

### Session 2026-04-28

- Q: During a refresh fetch (button click), what should happen to the previously displayed advice? → A: Keep previous advice visible; show loading indicator near the button only.
- Q: How should new advice content be communicated to screen reader users when it updates dynamically? → A: Wrap advice content in an `aria-live="polite"` region; updates are announced automatically.
- Q: When a refresh fetch fails, what should happen to the previously visible advice? → A: Keep previous advice visible; show error message alongside or below the card.
- Q: Should the application automatically retry failed API requests? → A: User-initiated retry only; no automatic retries.
- Q: What should the advice button label be (visible text and accessible name)? → A: Icon-only button; no visible text; accessible name provided via `aria-label="Get new advice"`; icon asset will be supplied.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Auto-Load Advice on Entry (Priority: P1)

A user opens the application for the first time. Without any interaction, the application immediately fetches a piece of advice from the API and displays both the advice slip number and the advice text. The user can read the advice right away.

**Why this priority**: This is the core value proposition of the app. If the page loads blank, the application has failed its primary purpose. Every other story depends on advice already being visible.

**Independent Test**: Open the application in a browser. Without clicking anything, verify that within a reasonable time an advice number and advice text are visible on the page.

**Acceptance Scenarios**:

1. **Given** the user has just opened the application, **When** the page finishes loading, **Then** a random advice slip number and advice text are displayed without any user interaction.
2. **Given** the application is loading advice on startup, **When** the fetch is in progress, **Then** a visible loading indicator is shown in place of the advice content.
3. **Given** the application has loaded advice, **When** the user inspects the page, **Then** the slip number is labelled clearly (e.g. "ADVICE #42") and the advice text is readable.

---

### User Story 2 — Request New Advice (Priority: P1)

A user who has already seen an advice slip wants to get a different one. They click a clearly labelled button and the application fetches and displays a new random advice slip, replacing the previous one.

**Why this priority**: Equal priority to auto-load — the button is the primary interaction mechanism of the application. Without it, the app has no interactive value.

**Independent Test**: With advice already displayed, click the "Get new advice" button. Verify that the displayed advice changes (slip number and/or text are different from before) within a reasonable time.

**Acceptance Scenarios**:

1. **Given** advice is currently displayed, **When** the user clicks the advice button, **Then** a loading indicator appears near the button while the new advice is being fetched; the previous advice slip number and text remain visible.
2. **Given** a fetch is in progress after clicking the button, **When** the API responds successfully, **Then** the new advice slip number and text replace the previous content and the loading indicator disappears.
3. **Given** the user clicks the button rapidly multiple times, **When** the requests complete, **Then** the final displayed advice reflects the last completed request without broken or mixed state.
4. **Given** the user clicks the button using only a keyboard (Tab to focus, Enter/Space to activate), **When** the button is activated, **Then** new advice is fetched and displayed — identical behaviour to mouse click.

---

### User Story 3 — Graceful Error Handling (Priority: P2)

A user attempts to load or refresh advice, but the API request fails (network error, server unavailable, etc.). The application informs the user clearly that something went wrong without crashing, and the user understands they can try again.

**Why this priority**: Error states are essential for a production-quality app, but the application still delivers value in the happy path without error handling. P2 reflects that it should ship soon after the core stories.

**Independent Test**: Simulate an API failure (e.g. disconnect network or mock a failed fetch). Verify that a human-readable error message appears and the button remains usable to retry.

**Acceptance Scenarios**:

1. **Given** the application attempts to fetch advice on initial load and the request fails, **When** the error occurs, **Then** a clear, user-friendly error message is displayed in the advice content area (not a raw error object or stack trace) and the advice button is visible.
2. **Given** advice is displayed and the user clicks the button but the refresh fetch fails, **When** the error occurs, **Then** the previously displayed advice remains visible and an error message appears alongside or below the card; the button remains accessible.
3. **Given** an error message is displayed, **When** the user clicks the advice button to retry, **Then** the error message is dismissed, a new fetch attempt is made, and the result (new advice or a fresh error) is shown.

---

### Edge Cases

- What happens when the API returns an empty or malformed response? The application should treat this as an error and display the error state rather than rendering blank content.
- What happens if the same advice slip number is returned on a retry? The display should update to show the new result even if the slip ID is identical (text may differ).
- What happens when the user's network is offline before the initial load completes? An error state should be shown with a retry affordance.
- What happens if the button is clicked while a fetch is already in progress? The button should be disabled or non-interactive during in-flight requests to prevent overlapping calls.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On initial page load, the application MUST automatically fetch a random advice slip from the Advice Slip API without any user interaction.
- **FR-002**: The application MUST display the advice slip number and advice text returned by the API. The advice content area MUST be wrapped in an `aria-live="polite"` live region so that screen readers automatically announce updates when new advice loads.
- **FR-003**: The application MUST display a visible loading indicator while an API request is in progress. On initial load, the loading indicator replaces the advice content area. During a refresh fetch (button click), the previously displayed advice remains visible and the loading indicator appears near the button only.
- **FR-004**: The application MUST provide a button that, when activated, fetches a new random advice slip and replaces the currently displayed advice. The button MUST be icon-only (no visible text label); it MUST carry `aria-label="Get new advice"` as its accessible name. The icon element MUST be marked `aria-hidden="true"`. The icon asset will be supplied separately.
- **FR-005**: The button MUST be disabled (or non-interactive) while a fetch request is in progress to prevent concurrent requests.
- **FR-006**: When an API request fails for any reason, the application MUST display a clear, human-readable error message. On initial-load failure, the error replaces the loading indicator in the advice content area. On refresh failure, the previously displayed advice MUST remain visible and the error message MUST appear alongside or below the card.
- **FR-007**: After displaying an error, the advice button MUST remain accessible so the user can retry the request.
- **FR-008**: All interactive elements MUST be keyboard-accessible and operable without a pointer device (WCAG 2.1 AA). The icon-only button MUST expose its accessible name exclusively via `aria-label`; the icon MUST be `aria-hidden="true"` to prevent duplicate or meaningless announcements. Error messages MUST use `aria-live="assertive"` so they are announced immediately.
- **FR-009**: The application MUST be fully responsive and usable across desktop, tablet, and mobile viewports.
- **FR-010**: Component styling MUST be modular so that a design system (colours, typography, spacing tokens) can be applied or replaced without structural changes to components.
- **FR-011**: The slip number display MUST be clearly labelled to differentiate it from the advice text (e.g. "ADVICE #42" followed by the advice body).

### Key Entities

- **Advice Slip**: A piece of advice returned by the API, consisting of a numeric `id` (slip number) and a `advice` string (the advice text).
- **Fetch State**: The current status of an API interaction — one of: `idle`, `loading`, `success`, or `error`. Drives the UI rendering logic.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Advice content (slip number + text) is visible to the user within 3 seconds of page load under normal network conditions, without any user interaction.
- **SC-002**: Clicking the advice button delivers new advice content to the screen within 3 seconds under normal network conditions.
- **SC-003**: A loading indicator is displayed within 100 ms of initiating a fetch, so the user always has immediate feedback that an action is in progress.
- **SC-004**: Every interactive element is reachable and operable via keyboard alone, confirmed by full keyboard-only navigation of the page.
- **SC-005**: The application renders without horizontal scrolling or layout breakage at viewport widths of 320px, 768px, and 1440px.
- **SC-006**: An API failure produces a visible, descriptive error message — no raw error objects, status codes alone, or silent failures.
- **SC-007**: After an error, the advice button remains visible and functional, allowing the user to retry without a full page reload.

## Assumptions

- The Advice Slip API (`https://api.adviceslip.com/advice`) is a public API with no authentication required and is available at implementation time.
- The API returns JSON in the documented shape: `{ "slip": { "id": number, "advice": string } }`.
- No caching or deduplication of advice slips is required — the same slip may be displayed more than once across sessions.
- The application is a single-page experience with no routing, authentication, or user accounts.
- Persistent storage of previously seen advice is out of scope.
- The visual design system (colours, fonts, spacing scale) will be provided separately and applied after initial functional implementation; the spec does not mandate specific design values.
- The advice button icon asset will be provided separately (e.g. as an SVG or image file); the implementation MUST reference it without hard-coding its visual appearance.
- Internet connectivity is assumed; the application does not need to function offline beyond showing an appropriate error.
- Failed API requests are NOT retried automatically. Retry is always user-initiated by clicking the advice button.
- The Advice Slip API does not require CORS configuration on the client side (it supports browser requests).
