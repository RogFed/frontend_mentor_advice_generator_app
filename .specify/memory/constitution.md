<!--
Sync Impact Report
==================
Version change: (none) → 1.0.0 — Initial ratification from blank template.
Modified principles: N/A (initial population)
Added sections:
  - Core Principles (5 principles)
  - Code Quality Standards
  - Development Workflow
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ reviewed — no changes required; Constitution Check
    gate language is generic and compatible with these principles.
  - .specify/templates/spec-template.md ✅ reviewed — no changes required; user story and
    requirements structure is compatible.
  - .specify/templates/tasks-template.md ✅ reviewed — no changes required; task phases
    and parallelism notation align with principle V.
  - .specify/templates/checklist-template.md ✅ reviewed — no domain-specific changes needed.
  - .specify/templates/constitution-template.md ✅ — source template, no update needed.
Follow-up TODOs: None. All placeholders resolved.
-->

# Advice Generator App Constitution

## Core Principles

### I. Modern React & TypeScript Best Practices (NON-NEGOTIABLE)

All UI MUST be built with React 19+ using functional components and hooks exclusively.
TypeScript MUST be used throughout the codebase with strict mode enabled — no implicit `any`,
no type assertions without justification. State management MUST follow React's built-in
primitives (`useState`, `useReducer`, `useContext`) before reaching for external libraries.
Props MUST be explicitly typed. Side effects MUST be confined to `useEffect` or custom hooks.
Components MUST remain pure and free of direct DOM manipulation unless absolutely required.

**Rationale**: Strict typing and functional patterns eliminate entire classes of runtime bugs,
make refactoring safe, and ensure the codebase stays maintainable as it grows.

### II. Vanilla CSS Styling System

All styling MUST be implemented using modern vanilla CSS — no external CSS frameworks
(Tailwind, Bootstrap, Material UI, etc.) and no CSS-in-JS libraries. CSS custom properties
(variables) MUST be used to define the design token system (colors, spacing, typography,
breakpoints). Styles MUST be scoped to components using CSS Modules or clearly namespaced
class names to prevent leakage. Third-party icon or font assets loaded via CDN are permitted.

**Rationale**: Vanilla CSS with custom properties provides full design control, zero runtime
overhead, no dependency churn, and forces deliberate, sustainable design decisions.

### III. Responsive Design First

Every component MUST be designed and tested across desktop (≥1024px), tablet (768px–1023px),
and mobile (<768px) viewports. Layouts MUST use fluid techniques — CSS Grid, Flexbox, and
relative units (`rem`, `%`, `clamp()`) — rather than fixed pixel dimensions. Media queries
MUST be written mobile-first (min-width). No feature MUST be hidden or degraded on mobile
unless explicitly justified and documented in the spec.

**Rationale**: The application targets all device form factors; responsive design MUST be a
first-class concern from the start, not retrofitted.

### IV. Accessibility (WCAG 2.1 AA Compliance)

All interactive elements MUST be keyboard-navigable and operable without a pointer device.
Semantic HTML elements MUST be used wherever appropriate (`<button>`, `<main>`, `<nav>`,
`<section>`, `<article>`, `<header>`, `<footer>`). Every non-decorative image MUST have
descriptive `alt` text. Color contrast MUST meet WCAG AA minimums (4.5:1 for normal text,
3:1 for large text). Focus indicators MUST be visible and styled. ARIA attributes MUST only
be used when native semantics are insufficient — never as a substitute for correct HTML.
Live regions (`aria-live`) MUST be used for dynamic content updates (e.g., new advice loaded).

**Rationale**: Accessibility is a non-negotiable quality dimension. It ensures the application
is usable by all people, including those using assistive technologies.

### V. Component Reusability & Separation of Concerns

Components MUST have a single, well-defined responsibility. Logic MUST be separated from
presentation: data-fetching and business logic MUST live in custom hooks or service modules,
not inline in JSX. Components MUST be designed for reuse where applicable — accepting props
rather than hard-coding values. File structure MUST reflect this separation
(`components/`, `hooks/`, `services/`). No component MUST exceed ~150 lines without a clear
justification; refactor into smaller composable units instead.

**Rationale**: Clear boundaries make components independently testable, reusable across
features, and straightforward to reason about and maintain.

## Code Quality Standards

- Biome MUST be run (`bun run check`) and pass with zero errors before any commit.
- All exported functions and components MUST have explicit TypeScript signatures.
- Magic numbers and repeated string literals MUST be extracted into named constants.
- API keys and secrets MUST be loaded from environment variables — never hard-coded.
- Dead code MUST be removed; commented-out code blocks are not permitted in the main branch.
- Test coverage MUST exist for custom hooks and utility functions. Component smoke tests
  are required for every new component added to the `src/components/` directory.

## Development Workflow

1. Every feature MUST begin with a spec (`/speckit.specify`) before implementation.
2. `bun run check` MUST pass locally before pushing any branch.
3. `bun run test` MUST pass with no failures before merging.
4. The dev server (`bun run dev`) MUST start without errors after any change.
5. Responsive behaviour MUST be manually verified at mobile, tablet, and desktop widths
   before a feature is considered complete.
6. Accessibility MUST be validated with keyboard-only navigation and a screen reader
   check (or automated tool such as axe-core) before closing a feature.

## Governance

This constitution supersedes all other development conventions for this project.
Any amendment MUST increment the version according to semantic versioning:
MAJOR for removed or redefined principles, MINOR for new principles or sections,
PATCH for clarifications and wording fixes. Amendments MUST update `LAST_AMENDED_DATE`
and record a Sync Impact Report (as an HTML comment at the top of this file).
All PRs MUST be reviewed against these principles before merge. Complexity MUST be
justified; when in doubt, choose the simpler approach (YAGNI). Refer to `AGENTS.md`
for runtime development guidance, tech stack versions, and command references.

**Version**: 1.0.0 | **Ratified**: 2026-04-28 | **Last Amended**: 2026-04-28
