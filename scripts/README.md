# scripts

## Overview
Build and verification automation scripts for the `ferry-ui` repository, specifically post-processing generated `shadcn` registry JSON artifacts.

## Interface
- `postbuild-registry.mjs`: Executable Node.js script (invoked via `pnpm registry:build`) that scans `apps/web/public/r/*.json` (excluding `registry.json`), rewrites internal monorepo imports (`@workspace/ui/components/*`, `@ferry-ui/core/{schemas,utils,fixtures}`, and `../{schemas,utils,fixtures}`) into consumer-ready aliases (`@/components/ui/*`, `@/lib/ferry/*`, `./*`), and asserts zero forbidden patterns remain.

## Invariants
- `REGISTRY_DIR` (`apps/web/public/r`) must exist before running; otherwise exits with code `1` [`postbuild-registry.mjs:REGISTRY_DIR`].
- Only files with extensions `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, or `.css` inside `item.files` are rewritten [`postbuild-registry.mjs:isCodeFile`].
- Zero matches for `FORBIDDEN_PATTERNS` (`@workspace/`, `@ferry-ui/`, `from $1`, unflattened `../(schemas|utils|fixtures)`) may remain after rewriting; any violation exits with code `1` [`postbuild-registry.mjs:FORBIDDEN_PATTERNS`].

## Side Effects
- Reads and overwrites modified JSON files in `apps/web/public/r/*.json` on disk.
- Logs summary counts to stdout/stderr and calls `process.exit(1)` on missing directory or remaining forbidden imports.

## Verification
- Run: `pnpm registry:build`
