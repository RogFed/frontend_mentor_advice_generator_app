# Feature Specification: Visual Redesign

**Feature Branch**: `002-visual-redesign`
**Created**: 2026-04-29
**Status**: Draft
**Input**: Design update based on Figma mockups and `style-guide.md` provided for the Advice Generator App.

## Clarifications

### Session 2026-04-29

- Q: Is the Figma MCP server available for precise token extraction? → A: No. The Figma MCP server is configured but not surfaced to the agent session (WebGL limitation + remote WSL context). `style-guide.md` and PNG mockups in `/design` are the authoritative source of truth for this feature.
- Q: Should the `AdviceButton` icon path be corrected from `/icon-dice.svg` (public/) to `src/images/icon-dice.svg` as part of this feature? → A: Yes. The icon asset exists in `src/images/icon-dice.svg` and must be imported as an ES module so Rsbuild bundles it correctly. The broken public path is fixed within this feature.
- Q: Should existing accessibility attributes (`aria-live`, `role="alert"`, `aria-label`) be preserved? → A: Yes, all accessibility behaviour from feature 001 must be fully preserved. This feature only updates presentation layer.
- Q: Which breakpoints are in scope? → A: `style-guide.md` defines 375px (mobile) and 1440px (desktop). Existing 768px breakpoint is preserved for the tablet Figma frame (`node-id=22149-285`).
- Q: Should the Google Fonts `@import` be added to `tokens.css`? → A: Yes. `tokens.css` already declares `--font-family-base: "Manrope", sans-serif` but does not load the font. The import must be added so Manrope 800 is available in the browser.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — User Sees Application Styled to Design Specification (Priority: P1)

A user opens the application and sees a visually polished interface that matches the provided design mockups. The card is rendered against a dark background, the advice text is large and readable in a contrasting light colour, a decorative divider separates the advice from the button area, and the action button glows on hover.

**Why this priority**: The visual redesign is the entire scope of this feature. Every functional requirement below serves this single user-visible outcome.

**Independent Test**: Open the application at 375px and 1440px viewport widths. Compare against `design/mobile-design.jpg` and `design/desktop-design.jpg`. Hover the button and compare against `design/active-states.jpg`.

**Acceptance Scenarios**:

1. **Given** the application loads at any viewport width, **When** the user views the page, **Then** the background colour matches Blue 950 (`hsl(218, 23%, 16%)`), the card background matches Blue 900 (`hsl(217, 19%, 24%)`), and the advice text is rendered in Blue 200 (`hsl(193, 38%, 86%)`).
2. **Given** the application has loaded advice, **When** the user views the advice card, **Then** a decorative horizontal divider (responsive: mobile SVG at <768px, desktop SVG at ≥768px) is visible between the advice text and the lower edge of the card.
3. **Given** the user views the advice label (e.g. "ADVICE #42"), **When** inspecting typography, **Then** it is rendered in Green 300 (`hsl(150, 100%, 66%)`), uppercase, with letter-spacing, in Manrope 800.
4. **Given** the user views the advice text, **When** inspecting typography, **Then** it is rendered at 28px (1.75rem) in Manrope 800.
5. **Given** the user hovers the advice button, **When** the pointer enters the button, **Then** a green glow (`box-shadow`) appears around the button — no background colour change occurs.
6. **Given** the application is viewed at 375px, **When** the user inspects the layout, **Then** no horizontal scroll occurs and the card and button are fully visible and centred.
7. **Given** the application is viewed at 1440px, **When** the user inspects the layout, **Then** the card has appropriate maximum width and is centred on the page.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The global design token file (`src/styles/tokens.css`) MUST be updated to use HSL colour values from `style-guide.md`: Blue 950 for `--color-bg`, Blue 900 for `--color-surface`, Blue 200 for `--color-text-primary`, Green 300 for `--color-text-accent` and `--color-button`.
- **FR-002**: A Google Fonts `@import` for Manrope weight 800 MUST be added to `src/styles/tokens.css` so the font is loaded by the browser. The existing `--font-family-base: "Manrope", sans-serif` token already references the font family.
- **FR-003**: The `--font-size-advice` token MUST be set to `1.75rem` (28px) as specified in `style-guide.md` Body Copy section.
- **FR-004**: The `--radius-card` token MUST be updated to `0.9375rem` (15px) to match the card corner radius visible in the PNG mockups.
- **FR-005**: The `--color-button-hover` token MUST be removed and replaced with `--color-button-glow: hsl(150, 100%, 66%)` to support the glow hover effect shown in `design/active-states.jpg`.
- **FR-006**: The `AdviceCard` component MUST render a responsive decorative divider between the advice text and the bottom of the card. The divider MUST use `src/images/pattern-divider-mobile.svg` at viewport widths below 768px and `src/images/pattern-divider-desktop.svg` at 768px and above, implemented via a `<picture>` element.
- **FR-007**: The advice button hover state MUST show a `box-shadow` glow effect using `--color-button-glow` instead of a background colour change. This matches the active state shown in `design/active-states.jpg`.
- **FR-008**: The `body` element in `App.css` MUST reference `var(--font-family-base)` and `var(--color-bg)` instead of hardcoded values, ensuring the token system drives all global styles.
- **FR-009**: All existing accessibility attributes from feature 001 MUST be preserved without modification: `aria-live="polite"` on `AdviceCard`, `role="alert"` on `ErrorMessage`, `aria-label="Get new advice"` on the button, `aria-hidden="true"` on the button icon.
- **FR-010**: The application MUST remain fully responsive and render without horizontal scroll or layout breakage at viewport widths of 320px, 375px, 768px, and 1440px.
- **FR-011**: The `AdviceButton` component MUST import `icon-dice.svg` as an ES module from `../../images/icon-dice.svg` and reference it via the imported identifier rather than the broken `/icon-dice.svg` public path.

### Key Entities

- **Design Token**: A CSS custom property defined in `src/styles/tokens.css` that maps a semantic name to a design value (colour, size, spacing, radius). All visual values in components reference tokens, never hardcoded values.
- **Pattern Divider**: A decorative SVG element rendered inside the advice card, visually separating the advice text from the button affordance area. Two variants exist: mobile (`pattern-divider-mobile.svg`) and desktop (`pattern-divider-desktop.svg`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The application renders without horizontal scroll at viewport widths 320px, 375px, 768px, and 1440px.
- **SC-002**: All 36 existing unit and integration tests from feature 001 continue to pass without modification.
- **SC-003**: The advice text colour (`hsl(193, 38%, 86%)`) on the card background (`hsl(217, 19%, 24%)`) achieves a contrast ratio ≥ 4.5:1 (WCAG AA for normal text).
- **SC-004**: The pattern divider SVG is visible inside the advice card at both 375px and 1440px viewport widths.
- **SC-005**: Hovering the advice button produces a visible `box-shadow` glow with no background colour change.
- **SC-006**: The Manrope 800 font loads and applies to all text elements (verifiable via browser DevTools computed styles).
- **SC-007**: `bun run build` produces a clean production build with no errors or warnings.
- **SC-008**: `bun run check` reports no Biome lint or format errors across all modified files.

## Assumptions

- `style-guide.md` is the authoritative source for colour values, font specification, and layout breakpoints for this feature.
- PNG files in `/design` serve as visual acceptance criteria for layout and spacing; exact pixel measurements are derived from the style guide and token contract.
- The Figma MCP server connection is unavailable in this session. If it becomes available in a future session, token values should be re-verified against the Figma node definitions.
- No new npm dependencies are introduced. The Google Fonts `@import` is a CSS-level network request, not a package dependency.
- Feature 001 functionality (auto-fetch, button click, error handling, loading states) is fully implemented and tested. This feature does not alter any JavaScript behaviour.
- The `AdviceButton.tsx` icon path fix (importing `icon-dice.svg` as an ES module from `src/images/`) is included in this feature scope.
