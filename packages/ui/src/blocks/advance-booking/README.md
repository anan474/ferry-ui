# advance-booking

## Overview
Composite workspace blocks for advance group reservations, prepaid travel agent deposit ledgers, and open outward/return ticket matching (`ARET` / `ATRET` / `XCH`).

## Interface
- `BookingWorkspace`, `BookingWorkspaceProps`: Reservation workspace with status/hold/audit header, DOCX/Excel toolbar, and passenger manifest/capacity/documents tabs [`booking-workspace.tsx:BookingWorkspace`].
- `AgentDepositLedgerCard`, `AgentDepositLedgerCardProps`: Prepaid agent balance header with low-balance warning and kind/text-filterable append-only ledger table [`agent-deposit-ledger-card.tsx:AgentDepositLedgerCard`].
- `ReturnLegMatcherDialog`, `ReturnLegMatcherDialogProps`: Dialog to search and match eligible open outward tickets in `ARET`, `ATRET`, or `XCH` mode with escrow destination tax and fare-delta preview [`return-leg-matcher-dialog.tsx:ReturnLegMatcherDialog`].

## Invariants
- `AgentDepositLedgerCard` flags `isLowBalance` when `availableBalance.amount <= lowBalanceThreshold.amount` [`agent-deposit-ledger-card.tsx:AgentDepositLedgerCard`].
- `ReturnLegMatcherDialog` resets `selectedId` to `null` whenever the dialog closes [`return-leg-matcher-dialog.tsx:handleOpenChange`].
- `BookingWorkspace` computes `namedPct` as `0` when `allocatedSeats <= 0` [`booking-workspace.tsx:BookingWorkspace`].

## Side Effects
- None beyond invoking controlled callback props (`onBack`, `onExportDocx`, `onExportExcel`, `onImportExcel`, `onEditPassenger`, `onResizeCapacity`, `onTopUp`, `onAdjust`, `onSearchChange`, `onConfirmMatch`).

## Verification
- Run: `pnpm test`
