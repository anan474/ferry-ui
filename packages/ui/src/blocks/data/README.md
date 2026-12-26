# data

## Overview
Reusable TanStack Table v8 data grid block for paginated, sortable, searchable resource management across ferry terminal and operator apps.

## Interface
- `ResourceDataTable`, `ResourceDataTableProps<TData>`: Generic data table supporting client or server pagination/sorting, search toolbar, row action dropdowns, and optional `Dialog`/`Sheet` forms [`resource-data-table.tsx:ResourceDataTable`].
- `ResourceRowAction`, `ResourceDataTableLabels`: Action item and i18n label override interfaces [`resource-data-table.tsx`].

## Invariants
- Column definitions must conform to TanStack Table v8 `ColumnDef<TData, unknown>[]` [`resource-data-table.tsx:ResourceDataTableProps`].

## Side Effects
- None directly; row action menus and create/edit controls delegate mutations to caller callbacks.

## Verification
- Run: `pnpm test`
