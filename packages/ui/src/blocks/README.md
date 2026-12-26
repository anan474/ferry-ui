# blocks

## Overview
Barrel entry point re-exporting all composite multi-component workflow blocks in `@workspace/ui`.

## Interface
- Re-exports all blocks from `pos`, `advance-booking`, `manifest`, `terminal`, `ancillary`, and `data` [`index.ts`].
- [advance-booking](./advance-booking/README.md): Booking workspace, agent deposit ledger, and return leg matcher dialog.
- [ancillary](./ancillary/README.md): Bunker delivery metering form.
- [data](./data/README.md): Reusable TanStack Table resource data grid.
- [manifest](./manifest/README.md): Print IMO manifest dialog.
- [pos](./pos/README.md): Check-in desk, passenger intake panel, payment tender panel, and DSR shift summary.
- [terminal](./terminal/README.md): Berth timeline board and PIDS display board.

## Invariants
- All blocks compose `@ferry-ui/core` types/utilities and `@workspace/ui` primitives/domain components [`index.ts`].

## Side Effects
- None directly (see child package contracts for timers, fullscreen, or callback behavior).

## Verification
- Run: `pnpm test`
