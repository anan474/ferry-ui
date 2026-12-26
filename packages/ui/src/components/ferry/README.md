# ferry

## Overview
Barrel entry point re-exporting all ferry-specific domain UI components grouped by workflow.

## Interface
- Re-exports all modules from `route`, `schedule`, `passenger`, `ticketing`, and `terminal` [`index.ts`].
- [passenger](./passenger/README.md): Category toggle, MRZ swipe input, two-tier passport expiry alert, and travel clearance override panel.
- [route](./route/README.md): UN/LOCODE port selector combobox and route swap bar.
- [schedule](./schedule/README.md): Voyage status badge, voyage card, trip selector bar, and occupancy barometer.
- [terminal](./terminal/README.md): Autogate scan verdict HUD and turnstile sync health banner.
- [ticketing](./ticketing/README.md): Fare/tax breakdown and monochrome 58mm/80mm thermal print artifacts.

## Invariants
- All domain components consume types/utils from `@ferry-ui/core` and primitives from `@workspace/ui/components/*` [`index.ts`].

## Side Effects
- None directly (see child package contracts for print/effect behavior).

## Verification
- Run: `pnpm test`
