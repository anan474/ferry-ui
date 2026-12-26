# components

## Overview
Base `shadcn/ui` (`--base ui-sdk`) UI primitives (`alert`, `badge`, `button`, `card`, `checkbox`, `combobox`, `dialog`, `dropdown-menu`, `field`, `input-group`, `input`, `label`, `progress`, `select`, `separator`, `sheet`, `table`, `tabs`, `textarea`, `toggle-group`, `toggle`) plus ferry-specific domain components.

## Interface
- Base primitive files: `alert.tsx`, `badge.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `combobox.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `field.tsx`, `input-group.tsx`, `input.tsx`, `label.tsx`, `progress.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `table.tsx`, `tabs.tsx`, `textarea.tsx`, `toggle-group.tsx`, `toggle.tsx`.
- [ferry](./ferry/README.md): Ferry-specific domain UI components.

## Invariants
- Primitives are generated with `shadcn` using `@ui-sdk/react` and Tailwind CSS v4 tokens from `@workspace/ui/globals.css`.

## Side Effects
- None at module load; overlay primitives (`dialog`, `sheet`, `dropdown-menu`, `combobox`, `select`) manage portals and focus traps via `@ui-sdk/react`.

## Verification
- Run: `pnpm --filter @workspace/ui typecheck`
