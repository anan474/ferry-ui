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
| `BoardingPass80mm` | POS thermal ticket preview and `window.print()` 80mm receipt output. | Financial payment receipts or mobile wallet passes. | `BoardingPass` |
| `GateScanHud` | Autogate or gangway scanner feedback for `valid`, `duplicate`, `wrong_sailing`, `expired`, or `invalid` scans. | Background sync errors or network drops (use `Alert`). | `GateScanResult` |
| `SyncHealthBanner` | Alert banner for overbooked sailings or unsynced terminal manifest entries with Resend All action. | Transient toast confirmations. | `overbookedExcess`, `unsyncedCount` |

## Workflow Blocks (`src/blocks/`)

| Block | When to Use | Path |
| :--- | :--- | :--- |
| `CheckinDesk` | Complete Counter POS check-in surface with TripSelectorBar, OccupancyBarometer, SyncHealthBanner, and manifest list. | `src/blocks/pos/checkin-desk.tsx` |
| `PassengerIntakePanel` | Two-panel passenger intake combining live Passport Profile summary, MRZ swipe, two-tier validity alerts, and Travel Clearance. | `src/blocks/pos/passenger-intake-panel.tsx` |
| `BookingWorkspace` | Full-viewport Advance Booking reservation workspace with status/hold/audit header and Manifest, Capacity, and Documents tabs. | `src/blocks/advance-booking/booking-workspace.tsx` |
| `PrintManifestDialog` | Scoped modal exposing Pre-Boarded, Pre-Boarded (All), and Boarded IMO manifest print actions. | `src/blocks/manifest/print-manifest-dialog.tsx` |
| `ResourceDataTable` | Reusable TanStack Table v8 master-data table (client or server-side pagination/sorting/filtering) with row actions and Dialog/Sheet CRUD shell. | `src/blocks/data/resource-data-table.tsx` |

## Layouts (`src/layouts/`)

| Layout | When to Use | Path |
| :--- | :--- | :--- |
| `TerminalAppShell` | Multi-terminal & multi-operator admin/POS shell with collapsible sidebar, 2D Context Switcher, dirty-draft confirm Dialog (`data-agent-confirm`), and Light/Dark/Glare toggle. | `src/layouts/terminal-app-shell.tsx` |
