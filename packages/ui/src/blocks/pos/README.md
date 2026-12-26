# pos

## Overview
Composite Counter POS workspace blocks for passenger check-in, two-panel passport intake, multi-tender checkout, and Daily Sales Report (DSR) / cashier shift closeout.

## Interface
- `CheckinDesk`, `CheckinDeskProps`, `CheckinStatusFilter`: Full counter workspace composing `OccupancyBarometer`, `TripSelectorBar`, `SyncHealthBanner`, status/agent/search filters, and manifest table [`checkin-desk.tsx:CheckinDesk`].
- `PassengerIntakePanel`, `PassengerIntakePanelProps`, `PassengerIntakeValue`: Two-panel intake layout combining live `PassportExpiryAlert` on the left with `PassportMrzInput`, `TravelClearancePanel`, `PassengerCategoryToggle`, and identity fields on the right [`passenger-intake-panel.tsx:PassengerIntakePanel`].
- `PaymentTenderPanel`, `PaymentTenderPanelProps`: Multi-tender split checkout (`cash`, `card`, `qr`, `agent_deposit`, `gateway`) with optional supervisor void/refund dialog [`payment-tender-panel.tsx:PaymentTenderPanel`].
- `DsrSummaryGrid`, `DsrSummaryGridProps`: Multi-currency KPI strip, tender totals, cash drawer variance calculation, category breakdown table, and close-shift confirm dialog [`dsr-summary-grid.tsx:DsrSummaryGrid`].

## Invariants
- `CheckinDesk` counts `unsynced` records exclusively among non-cancelled rows where `terminalSyncStatus !== "synced"` [`checkin-desk.tsx:counts`].
- `PassengerIntakePanel` only auto-populates fields from `PassportMrzInput` when `result.valid === true` [`passenger-intake-panel.tsx:handleParsed`].
- `DsrSummaryGrid` computes cash variance as `counted.amount - expected.amount` rounded to 2 decimal places per currency [`dsr-summary-grid.tsx:cashPairs`].

## Side Effects
- None beyond invoking controlled callback props (`onSettle`, `onVoidRefund`, `onCloseShift`, `onSyncSchedules`, `onReconcile`, etc.).

## Verification
- Run: `pnpm test`
