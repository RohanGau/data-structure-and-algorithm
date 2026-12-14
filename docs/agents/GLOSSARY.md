# Glossary

Terms with a repo-specific meaning.

- **Problem folder**: a folder under `problems/` that directly holds `.js`/`.ts` files. One TRACKER row each.
- **solved**: TRACKER status; the folder must have tests, typecheck and pass its tests in hooks and CI.
- **wip**: TRACKER status; tests run as a report only. Default for folders missing from the TRACKER.
- **Gate**: `scripts/gate.mjs`; `pnpm verify` runs it in pre-push and CI.
- **Playground**: the browser editor in `playground/`. Dev mode (`pnpm play`) saves to disk; static mode (`pnpm build`, the public site) saves to localStorage.
- **Visualizer**: a self-contained `problems/**/*.html` page; linked from the playground header for the open file's folder.
