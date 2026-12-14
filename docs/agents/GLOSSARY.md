# Glossary

Terms with a repo-specific meaning.

- **Problem folder**: a folder under `problems/` that directly holds `.js`/`.ts` files. One TRACKER row each.
- **solved**: TRACKER status; the folder must have tests, typecheck and pass its tests in hooks and CI.
- **wip**: TRACKER status; tests run as a report only. Default for folders missing from the TRACKER.
- **Gate**: `scripts/gate.mjs`; `pnpm verify` runs it in pre-push and CI.
- **Playground**: the browser editor in `playground/`, served by `pnpm play` (dev server only).
