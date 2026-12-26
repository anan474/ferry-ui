# web

## Overview
Vite + React 19 interactive showcase workbench, `/llms.txt` host, and static `/r/*.json` registry output app for `ferry-ui`.

## Interface
- `vite.config.ts`: Default Vite config using `VITE_BASE ?? "/"`, `@vitejs/plugin-react`, `@tailwindcss/vite`, and `@` alias mapped to `./src` [`vite.config.ts`].
- `vitest.config.ts`: Merges `vite.config.ts` with `jsdom` test environment, `setupFiles: ["./src/test/setup.ts"]`, and `css: false` [`vitest.config.ts`].
- `eslint.config.js`: Flat ESLint config ignoring `dist`, applying JS/TS/React Hooks/React Refresh recommended rules with `react-refresh/only-export-components` disabled [`eslint.config.js`].
- [src](./src/README.md): Showcase application shell, theme provider, and story catalog.

## Invariants
- Workspace dependencies `@ferry-ui/core` and `@workspace/ui` must be resolved via pnpm workspace protocol [`package.json`].
- Vitest tests run in `jsdom` with `./src/test/setup.ts` and CSS processing disabled [`vitest.config.ts`].

## Side Effects
- Build outputs static assets into `dist/` via `tsc -b && vite build` [`package.json`].
- Registry build scripts output static JSON items into `public/r/`.

## Verification
- Run: `pnpm --filter web test`
