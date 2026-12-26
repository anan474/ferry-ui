# Ferry UI Component Guide

Quick reference for humans and AI coding agents deciding when to use each domain component, workflow block, or layout shell, and what backend-agnostic schema it expects.

## Domain Molecules (`src/components/ferry/`)

| Component | When to Use | Avoid When | Required Schema |
| :--- | :--- | :--- | :--- |
| `PortSelector` / `RouteSwapBar` | Origin & destination search with UN/LOCODE filtering and instant swap. | Static single-route terminals where origin is fixed (pass `disabled` or display a `Badge`). | `Port[]` |
| `VoyageStatusBadge` | Any sailing row, FIDS board, or booking card showing live voyage status. | Generic app alerts or non-voyage statuses (use `Badge` or `Alert`). | `VoyageStatus` |
| `VoyageCard` | Sailing picker in online booking (`default`), Counter POS (`compact`), or Kiosk (`touch`). | Dense 50+ row manifest tables (use `ResourceDataTable` with `VoyageStatusBadge`). | `Voyage` |
| `TripSelectorBar` | Operational date + voyage picker with optional Sync, Reconcile, and past-trip guard. | Consumer B2C route search (use `RouteSwapBar` + `VoyageCard`). | `Voyage[]` |
| `OccupancyBarometer` | Compact vessel capacity bar and 9-metric counter strip at POS. | Public marketing availability badges. | `OccupancyMetrics` |
| `PassportMrzInput` | 1-swipe ICAO TD3 passport reader or paste input at Counter POS / self check-in. | Domestic-only routes that accept national IDs without MRZ. | `MrzParseResult` |
| `PassportExpiryAlert` | Inline two-tier cross-border validity barrier (default 6m 11d strict floor / 7m 16d NTL advisory) with optional supervisor override. | Domestic voyages without immigration passport rules. | `expiryDate`, `travelDate` |
| `TravelClearancePanel` | Sovereign visa/VoA advisory acknowledgment and exemption document override. | Domestic routes with no immigration clearance rules. | `TravelClearanceState` |
| `PassengerCategoryToggle` | Quick Adult / Child / Infant segmented toggle in POS intake. | Multi-select filters or arbitrary tariff lists. | `PassengerCategory` |
| `FareTaxBreakdown` | Checkout summary, POS tender screen, or agent quote showing base fare, seaport taxes, insurance, and return tax escrow. | Simple single-number price tags (use `formatMoney`). | `FareBreakdown` |
| `BoardingPass80mm` | POS thermal ticket preview and `window.print()` 80mm boarding pass output. | Financial payment receipts (`ThermalReceipt80mm`) or mobile wallet passes. | `BoardingPass` |
| `ThermalReceipt80mm` | Financial 80mm payment receipt with operator/tax ID, itemized fare/tax/discount lines, tender split, optional e-invoice QR, and `COPY`/`REPRINT`/`VOIDED` watermarks. | Passenger boarding passes (`BoardingPass80mm`). | `ThermalReceipt` |
| `BaggageTagLabel` | Monochrome-safe `58mm`/`80mm` luggage tag linked to `manifestEntryId` with destination UN/LOCODE, piece `i of N`, weight, excess fee, QR, and tear-off stub. | Passenger tickets or shipping manifests. | `BaggageTag` |
| `GateScanHud` | Autogate or gangway scanner feedback for `valid`, `duplicate`, `wrong_sailing`, `expired`, or `invalid` scans. | Background sync errors or network drops (use `Alert`). | `GateScanResult` |
| `SyncHealthBanner` | Alert banner for overbooked sailings or unsynced terminal manifest entries with Resend All action. | Transient toast confirmations. | `overbookedExcess`, `unsyncedCount` |

## Workflow Blocks (`src/blocks/`)

| Block | When to Use | Path |
| :--- | :--- | :--- |
| `CheckinDesk` | Complete Counter POS check-in surface with TripSelectorBar, OccupancyBarometer, SyncHealthBanner, and manifest list. | `src/blocks/pos/checkin-desk.tsx` |
| `PassengerIntakePanel` | Two-panel passenger intake combining live Passport Profile summary, MRZ swipe, two-tier validity alerts, and Travel Clearance. | `src/blocks/pos/passenger-intake-panel.tsx` |
| `PaymentTenderPanel` | Split-tender checkout (`cash` w/ change, `card`, `qr`, `agent_deposit`, `gateway`) plus supervisor Void/Refund `Dialog` (`data-agent-confirm`). | `src/blocks/pos/payment-tender-panel.tsx` |
| `DsrSummaryGrid` | Multi-currency DSR & Cashier Shift reconciliation KPI strip, tender pills, cash drawer variance, category matrix, and close-shift confirm dialog. | `src/blocks/pos/dsr-summary-grid.tsx` |
| `BookingWorkspace` | Full-viewport Advance Booking reservation workspace with status/hold/audit header and Manifest, Capacity, and Documents tabs. | `src/blocks/advance-booking/booking-workspace.tsx` |
| `AgentDepositLedgerCard` | Prepaid travel agent balance header (low-balance warning, Top-up/Adjust callbacks) and filterable append-only ledger table. | `src/blocks/advance-booking/agent-deposit-ledger-card.tsx` |
| `ReturnLegMatcherDialog` | Open outward ticket return matcher (`ARET` / `ATRET` / `XCH`) with eligibility checks, escrow `destTax` / fare-delta preview, and `data-agent-confirm`. | `src/blocks/advance-booking/return-leg-matcher-dialog.tsx` |
| `PrintManifestDialog` | Scoped modal exposing Pre-Boarded, Pre-Boarded (All), and Boarded IMO manifest print actions. | `src/blocks/manifest/print-manifest-dialog.tsx` |
| `BerthTimelineBoard` | CSS-grid 12h/24h turnaround Gantt with auto-detected overlap conflicts, current-time line, and keyboard berth reassignment. | `src/blocks/terminal/berth-timeline-board.tsx` |
| `PidsDisplayBoard` | Full-screen 16:9 public TV display supporting `departures` / `arrivals` / `combined`, live port-local clock, pagination, ticker, and dark/high-contrast kiosk themes. | `src/blocks/terminal/pids-display-board.tsx` |
| `BunkerMeterForm` | Marine fuel delivery metering form computing net volume and tariff preview from start/end meter readings with `data-agent-confirm`. | `src/blocks/ancillary/bunker-meter-form.tsx` |
| `ResourceDataTable` | Reusable TanStack Table v8 master-data table (client or server-side pagination/sorting/filtering) with row actions and Dialog/Sheet CRUD shell. | `src/blocks/data/resource-data-table.tsx` |

## Layouts (`src/layouts/`)

| Layout | When to Use | Path |
| :--- | :--- | :--- |
| `TerminalAppShell` | Multi-terminal & multi-operator admin/POS shell with collapsible sidebar, 2D Context Switcher, dirty-draft confirm Dialog (`data-agent-confirm`), and Light/Dark/Glare toggle. | `src/layouts/terminal-app-shell.tsx` |

## Install Note (`ferry-agent-rules`)

Install `ferry-tokens` and `ferry-core` before adding domain components or blocks. `ferry-agent-rules` targets `.agents/rules/ferry-*.md` relative to the project where `shadcn` runs — in monorepos where `components.json` lives inside `frontend/`, move the generated files from `frontend/src/.agents/rules/` (or `frontend/.agents/rules/`) up to the repo root `.agents/rules/`.
