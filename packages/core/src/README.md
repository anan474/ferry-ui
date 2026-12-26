# src

## Overview
Barrel entry point re-exporting all `@ferry-ui/core` schemas, pure utilities, and mock fixtures.

## Interface
- Re-exports `*` from `./schemas`, `./utils`, and `./fixtures` [`index.ts`].
- [schemas](./schemas/README.md): Domain TypeScript types and enums.
- [utils](./utils/README.md): Pure MRZ, passport validity, currency, timezone, and QR helpers.
- [fixtures](./fixtures/README.md): SEA cross-border mock data fixtures.

## Invariants
- No framework-specific imports (React/Vue/DOM) may exist in `src/` [`index.ts`].

## Side Effects
- None.

## Verification
- Run: `pnpm --filter @ferry-ui/core typecheck`
