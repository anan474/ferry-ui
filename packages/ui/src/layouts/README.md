# layouts

## Overview
Application-level layout shells for ferry terminal and multi-operator web apps.

## Interface
- `TerminalAppShell`: Multi-tenant 2D workspace shell with collapsible sidebar, terminal/operator context switchers, surface mode (`light` / `dark` / `glare`) toggle, and dirty-draft switch confirmation dialog [`terminal-app-shell.tsx:TerminalAppShell`].
- `SurfaceMode`: Union `"light" | "dark" | "glare"` [`terminal-app-shell.tsx:SurfaceMode`].
- `TerminalNavItem`, `TerminalNavSection`, `TerminalAppShellLabels`, `TerminalAppShellProps`: Public TypeScript interfaces [`terminal-app-shell.tsx`].
- `index.ts`: Re-exports `*` from `./terminal-app-shell` [`index.ts`].

## Invariants
- When `isDirty` is `true`, switching terminal, operator, or navigation intercepts the action and opens a discard confirmation `Dialog` before calling `onTerminalChange`, `onOperatorChange`, or `onNavSelect` [`terminal-app-shell.tsx`].
- When `operatorLocked` is `true`, the operator renders as a read-only `Badge` instead of a `Select` [`terminal-app-shell.tsx`].
- Selecting `"All Operators (Terminal Ops)"` maps the sentinel value `"__all__"` to `null` [`terminal-app-shell.tsx:ALL_OPERATORS_VALUE`].

## Side Effects
- None beyond invoking controlled callback props (`onNavSelect`, `onTerminalChange`, `onOperatorChange`, `onSurfaceChange`).

## Verification
- Run: `pnpm test`
