# Copilot Instructions

## Keeping AGENTS.md in Sync

Whenever dependencies are added, removed, or updated, you **must** also update `AGENTS.md` in the same change:

1. **Tech Stack table** — set each tool's version to the exact pinned version in `package.json`.
   - For **Bun**, use the output of `bun --version` (it is not listed in `package.json`).
   - All versions must be exact — no `^`, `~`, or `latest`.

2. **Last updated date** — update the `<!-- Last updated: Month YYYY -->` comment at the bottom of the `## Dependency Management` section to the current month and year.

### Version mapping

| AGENTS.md row | Source |
|---------------|--------|
| React | `dependencies.react` in `package.json` |
| TypeScript | `devDependencies.typescript` in `package.json` |
| Rsbuild | `devDependencies.@rsbuild/core` in `package.json` |
| Biome | `devDependencies.@biomejs/biome` in `package.json` |
| Rstest | `devDependencies.@rstest/core` in `package.json` |
| Bun | `bun --version` |


<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
at specs/001-advice-generator-app/plan.md
<!-- SPECKIT END -->
