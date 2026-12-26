# @workspace/ui

## Overview
Component library package implementing `shadcn/ui` (`--base ui-sdk`) primitives, ferry-specific domain components, composite workflow blocks, and layout shells styled with Tailwind CSS v4.

## Interface
- `eslint.config.js`: Flat ESLint configuration ignoring `dist` with JS/TS/React Hooks/React Refresh recommended rules (`react-refresh/only-export-components` disabled) [`eslint.config.js`].
- Export subpaths in `package.json`: `./globals.css`, `./lib/*`, `./components/*`, `./components/ferry`, `./blocks`, `./layouts`, `./hooks/*` [`package.json`].
- [src](./src/README.md): Blocks, primitives, ferry domain components, layouts, and utilities.

## Invariants
- Depends on `@ferry-ui/core` via `workspace:*` protocol [`package.json`].
- All component exports conform to `package.json` subpath mappings for monorepo consumers and registry builds.

## Side Effects
- None at package root.

## Verification
- Run: `pnpm --filter @workspace/ui typecheck`
