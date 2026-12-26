# schedule

## Overview
Sailing schedule, vessel status, trip selection, and occupancy monitoring components for booking portals and counter POS workspaces.

## Interface
- `VoyageStatusBadge`, `VoyageStatusBadgeProps`: Semantic status pill supporting `scheduled`, `boarding`, `final_call`, `delayed` (with optional `delayMinutes`), `departed`, and `cancelled` in `"subtle"` or `"solid"` emphasis [`voyage-status-badge.tsx:VoyageStatusBadge`].
- `VoyageCard`, `VoyageCardProps`: Density-aware sailing card displaying port-local departure/arrival times, cabin quota progress bar, lowest fare, and selection button [`voyage-card.tsx:VoyageCard`].
- `TripSelectorBar`, `TripSelectorBarProps`, `TripSelectorBarLabels`: Date picker + voyage `Select` bar with optional Sync/Reconcile buttons and past-trip guard alert [`trip-selector-bar.tsx:TripSelectorBar`].
- `OccupancyBarometer`, `OccupancyBarometerProps`, `OccupancyBarometerLabels`: Progress bar with `OVERBOOKED`/`FULL`/`NEAR FULL`/`AVAILABLE` badge and 9-metric counter grid [`occupancy-barometer.tsx:OccupancyBarometer`].

## Invariants
- `VoyageCard` disables selection when `status` is `"cancelled"` or `"departed"`, or when `totalAvailable === 0` [`voyage-card.tsx:VoyageCard`].
- `OccupancyBarometer` flags `isOverbooked` when `metrics.available < 0`, `isFull` when `available === 0 && totalSeat > 0`, and `isNearFull` when occupancy is `>= 85%` [`occupancy-barometer.tsx:OccupancyBarometer`].
- `TripSelectorBar` renders the destructive `past-trip-guard` alert whenever `isPastTrip` is `true`, and disables Reconcile when `!selectedVoyageId` [`trip-selector-bar.tsx:TripSelectorBar`].

## Side Effects
- None beyond invoking controlled callbacks (`onSelect`, `onDateChange`, `onVoyageChange`, `onSync`, `onReconcile`).

## Verification
- Run: `pnpm test`
