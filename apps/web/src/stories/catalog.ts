export type RegistryItemType =
  | "registry:file"
  | "registry:lib"
  | "registry:component"
  | "registry:block"

export interface RegistryEntry {
  name: string
  type: RegistryItemType
  title: string
  summary: string
}

export type StorySection = "Overview" | "Blocks" | "Components"

export interface StoryMeta {
  id: string
  section: StorySection
  group: string
  title: string
  description: string
  registryName: string
  registryType: RegistryItemType
  sourcePath: string
}

export const REGISTRY_ITEMS: readonly RegistryEntry[] = [
  {
    name: "ferry-tokens",
    type: "registry:file",
    title: "Ferry Semantic Tokens",
    summary:
      "Maritime semantic CSS vars for voyage statuses, density modes, outdoor glare, and 80mm print isolation.",
  },
  {
    name: "ferry-core",
    type: "registry:lib",
    title: "Ferry Domain Schemas & Utilities",
    summary:
      "Backend-agnostic TS schemas, ICAO TD3 MRZ parser, two-tier passport validity (6m 11d / 7m 16d), and formatters.",
  },
  {
    name: "ferry-fixtures",
    type: "registry:lib",
    title: "Ferry Mock Fixtures",
    summary:
      "SEA cross-border UN/LOCODE ports, sailings, occupancy metrics, check-in records, bookings, MRZ & gate scan samples.",
  },
  {
    name: "port-selector",
    type: "registry:component",
    title: "Port Selector & Route Swap Bar",
    summary:
      "Keyboard-first UN/LOCODE port combobox and origin/destination swap bar built on @ui-sdk/react/combobox.",
  },
  {
    name: "voyage-status-badge",
    type: "registry:component",
    title: "Voyage Status Badge",
    summary:
      "Semantic maritime status pill for scheduled, boarding, final call, delayed, departed, and cancelled sailings.",
  },
  {
    name: "voyage-card",
    type: "registry:component",
    title: "Voyage Card",
    summary:
      "Density-aware sailing card with port-local times, cabin quota progress, multi-currency fares, and status badge.",
  },
  {
    name: "trip-selector-bar",
    type: "registry:component",
    title: "Trip Selector Bar",
    summary:
      "Operational date + voyage selector with Sync, Reconcile, remaining seats badge, and past-trip guard banner.",
  },
  {
    name: "occupancy-barometer",
    type: "registry:component",
    title: "Occupancy Barometer",
    summary:
      "Vessel occupancy progress bar with status badge and 9-metric counter strip matching production POS.",
  },
  {
    name: "passport-mrz-input",
    type: "registry:component",
    title: "Passport MRZ Input & Expiry Alert",
    summary:
      "1-swipe ICAO TD3 passport MRZ parser with check digits and two-tier validity alerts (strict floor + NTL advisory).",
  },
  {
    name: "travel-clearance-panel",
    type: "registry:component",
    title: "Travel Clearance & Visa Override",
    summary:
      "VoA/e-VoA advisory acknowledgment and supervisory visa exemption override with data-agent-confirm guard.",
  },
  {
    name: "passenger-category-toggle",
    type: "registry:component",
    title: "Passenger Category Toggle",
    summary:
      "Compact ToggleGroup for Adult, Child, Infant, FOC, and Senior passenger categories.",
  },
  {
    name: "fare-tax-breakdown",
    type: "registry:component",
    title: "Fare & Seaport Tax Breakdown",
    summary:
      "Itemized fare card with base fare, seaport taxes, passenger insurance, and TWA/ATWA return tax escrow.",
  },
  {
    name: "boarding-pass-80mm",
    type: "registry:component",
    title: "80mm Thermal Boarding Pass",
    summary:
      "Monochrome-safe exact 80mm thermal ticket preview with deterministic QR code and @media print isolation.",
  },
  {
    name: "thermal-receipt-80mm",
    type: "registry:component",
    title: "80mm Thermal Payment Receipt",
    summary:
      "Decoupled financial 80mm receipt with operator tax ID, tender split, e-invoice QR, and COPY/REPRINT/VOIDED watermarks.",
  },
  {
    name: "baggage-tag-label",
    type: "registry:component",
    title: "Thermal Baggage Tag (58mm / 80mm)",
    summary:
      "Monochrome-safe luggage tag with bold UN/LOCODE destination, piece count, weight, excess fee, QR, and tear-off claim stub.",
  },
  {
    name: "gate-scan-hud",
    type: "registry:component",
    title: "Terminal Gate Scan HUD",
    summary:
      "High-contrast autogate verdict HUD for valid, duplicate, wrong sailing, and expired ticket scans.",
  },
  {
    name: "sync-health-banner",
    type: "registry:component",
    title: "Sync Health Banner",
    summary:
      "Overbooking capacity barrier and unsynced terminal boarding-pass alert with Resend All action.",
  },
  {
    name: "checkin-desk",
    type: "registry:block",
    title: "Counter POS Check-In Desk",
    summary:
      "Full counter check-in workspace with OccupancyBarometer, TripSelectorBar, SyncHealthBanner, filters, and manifest table.",
  },
  {
    name: "passenger-intake-panel",
    type: "registry:block",
    title: "Two-Panel Passenger Intake",
    summary:
      "Live Passport Profile + two-tier validity alerts on the left; MRZ swipe, Travel Clearance, and identity fields on the right.",
  },
  {
    name: "payment-tender-panel",
    type: "registry:block",
    title: "Multi-Tender Payment Panel",
    summary:
      "Split-tender checkout (Cash w/ change, Card, QR, Agent Deposit, Gateway) + supervisor Void/Refund Dialog.",
  },
  {
    name: "dsr-summary-grid",
    type: "registry:block",
    title: "DSR & Cashier Shift Summary",
    summary:
      "Multi-currency KPI strip, tender breakdown pills, cash drawer variance, category table, and close-shift confirm dialog.",
  },
  {
    name: "booking-workspace",
    type: "registry:block",
    title: "Advance Booking Workspace",
    summary:
      "Reservation workspace with status/hold/audit header, DOCX/Excel toolbar, and Manifest, Capacity, and Documents tabs.",
  },
  {
    name: "agent-deposit-ledger-card",
    type: "registry:block",
    title: "Agent Deposit Ledger Card",
    summary:
      "Prepaid travel agent balance header with low-balance warning and filterable append-only ledger table.",
  },
  {
    name: "return-leg-matcher-dialog",
    type: "registry:block",
    title: "Return Leg Matcher Dialog",
    summary:
      "Open outward ticket matcher (ARET/ATRET/XCH) with eligibility states, escrow dest tax & fare-delta preview.",
  },
  {
    name: "print-manifest-dialog",
    type: "registry:block",
    title: "Print IMO Manifest Dialog",
    summary:
      "Scoped TripSelectorBar modal with Pre-Boarded, Pre-Boarded (All), and Boarded actions gated on voyage selection.",
  },
  {
    name: "berth-timeline-board",
    type: "registry:block",
    title: "Berth Timeline Board",
    summary:
      "CSS-grid 12h/24h turnaround Gantt with auto overlap conflict detection and keyboard berth reassignment.",
  },
  {
    name: "pids-display-board",
    type: "registry:block",
    title: "PIDS Public TV Display Board",
    summary:
      "16:9 terminal TV display with departures/arrivals/combined modes, live clock, pagination, ticker, and kiosk themes.",
  },
  {
    name: "bunker-meter-form",
    type: "registry:block",
    title: "Bunker Delivery Meter Form",
    summary:
      "Marine fuel delivery form computing net volume from meter start/end delta with tariff preview and confirmation guard.",
  },
  {
    name: "terminal-app-shell",
    type: "registry:block",
    title: "Terminal App Shell",
    summary:
      "Collapsible sidebar + command bar with 2D Terminal/Operator switcher, dirty-draft confirm Dialog, and surface toggle.",
  },
  {
    name: "resource-data-table",
    type: "registry:block",
    title: "Resource Data Table & CRUD Shell",
    summary:
      "TanStack Table v8 master-data block (client/server modes) with search, sorting, pagination, row actions, and Dialog/Sheet CRUD.",
  },
  {
    name: "ferry-agent-rules",
    type: "registry:file",
    title: "Ferry UI Agent Rules & Guide",
    summary:
      "Installable design invariants and component selection guide for AI coding agents working on ferry apps.",
  },
] as const

export const STORIES: readonly StoryMeta[] = [
  // Overview
  {
    id: "overview-registry",
    section: "Overview",
    group: "Getting Started",
    title: "Registry Index",
    description:
      "All 31 installable tokens, schemas, fixtures, components, workflow blocks, layout shells, and agent rules.",
    registryName: "ferry-core",
    registryType: "registry:lib",
    sourcePath: "registry.json",
  },
  {
    id: "overview-tokens",
    section: "Overview",
    group: "Design Tokens",
    title: "Status & Contrast Matrix",
    description:
      "Semantic maritime status pills and surface tokens tested across Light, Dark, and Outdoor Glare modes.",
    registryName: "ferry-tokens",
    registryType: "registry:file",
    sourcePath: "packages/core/src/tokens/ferry.css",
  },

  // Blocks (Workflows)
  {
    id: "block-checkin-desk",
    section: "Blocks",
    group: "POS",
    title: "Check-In Desk",
    description:
      "Complete counter check-in workspace with 9-metric occupancy barometer, trip selector, sync banner, filters, and manifest table.",
    registryName: "checkin-desk",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/pos/checkin-desk.tsx",
  },
  {
    id: "block-passenger-intake",
    section: "Blocks",
    group: "POS",
    title: "Passenger Intake",
    description:
      "Two-panel intake pairing live passport profile and two-tier expiry alerts with MRZ swipe and travel clearance overrides.",
    registryName: "passenger-intake-panel",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/pos/passenger-intake-panel.tsx",
  },
  {
    id: "block-payment-tender",
    section: "Blocks",
    group: "POS",
    title: "Payment Tender Panel",
    description:
      "Split-tender checkout (Cash, Card, QR, Agent Deposit, Gateway) with live change calc and supervisor Void/Refund Dialog.",
    registryName: "payment-tender-panel",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/pos/payment-tender-panel.tsx",
  },
  {
    id: "block-dsr-summary",
    section: "Blocks",
    group: "POS",
    title: "DSR & Cashier Shift",
    description:
      "Multi-currency KPI strip, tender breakdown pills, cash drawer variance, category matrix, and close-shift confirm dialog.",
    registryName: "dsr-summary-grid",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/pos/dsr-summary-grid.tsx",
  },
  {
    id: "block-booking-workspace",
    section: "Blocks",
    group: "Advance Booking",
    title: "Booking Workspace",
    description:
      "Full reservation workspace with audit/hold header, DOCX/Excel import-export toolbar, and Manifest / Capacity / Documents tabs.",
    registryName: "booking-workspace",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/advance-booking/booking-workspace.tsx",
  },
  {
    id: "block-agent-deposit-ledger",
    section: "Blocks",
    group: "Advance Booking",
    title: "Agent Deposit Ledger",
    description:
      "Travel agent prepaid balance header with low-balance warning and filterable append-only ledger table.",
    registryName: "agent-deposit-ledger-card",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/advance-booking/agent-deposit-ledger-card.tsx",
  },
  {
    id: "block-return-leg-matcher",
    section: "Blocks",
    group: "Advance Booking",
    title: "Return Leg Matcher",
    description:
      "Controlled dialog matching open outward ticket legs for ARET, ATRET, and XCH with eligibility & fare-delta preview.",
    registryName: "return-leg-matcher-dialog",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/advance-booking/return-leg-matcher-dialog.tsx",
  },
  {
    id: "block-berth-timeline",
    section: "Blocks",
    group: "Terminal Ops",
    title: "Berth Timeline Board",
    description:
      "CSS-grid 12h/24h jetty occupancy Gantt with automatic overlap conflict detection and keyboard berth reassignment.",
    registryName: "berth-timeline-board",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/terminal/berth-timeline-board.tsx",
  },
  {
    id: "block-pids-display",
    section: "Blocks",
    group: "Terminal Ops",
    title: "PIDS TV Display Board",
    description:
      "16:9 public display board with departures/arrivals/combined modes, port-local clock, pagination, ticker, and kiosk themes.",
    registryName: "pids-display-board",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/terminal/pids-display-board.tsx",
  },
  {
    id: "block-bunker-meter",
    section: "Blocks",
    group: "Ancillary Billing",
    title: "Bunker Meter Form",
    description:
      "Marine fuel delivery form computing net volume and tariff preview from flow-meter readings with data-agent-confirm.",
    registryName: "bunker-meter-form",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/ancillary/bunker-meter-form.tsx",
  },
  {
    id: "block-print-manifest",
    section: "Blocks",
    group: "Manifest",
    title: "Print IMO Manifest Dialog",
    description:
      "Scoped TripSelectorBar modal exposing Pre-Boarded, Pre-Boarded (All), and Boarded manifest actions gated on voyage selection.",
    registryName: "print-manifest-dialog",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/manifest/print-manifest-dialog.tsx",
  },
  {
    id: "block-terminal-app-shell",
    section: "Blocks",
    group: "Layouts",
    title: "Terminal App Shell",
    description:
      "Multi-terminal & multi-operator shell with collapsible sidebar, 2D Context Switcher, dirty-draft confirm Dialog (data-agent-confirm), and Light/Dark/Glare toggle.",
    registryName: "terminal-app-shell",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/layouts/terminal-app-shell.tsx",
  },
  {
    id: "block-resource-data-table",
    section: "Blocks",
    group: "Data",
    title: "Resource Data Table",
    description:
      "Reusable TanStack Table v8 master-data block supporting client & server modes, search toolbar, column sorting, pagination, row actions, and Dialog/Sheet CRUD shell.",
    registryName: "resource-data-table",
    registryType: "registry:block",
    sourcePath: "packages/ui/src/blocks/data/resource-data-table.tsx",
  },

  // Domain Components
  {
    id: "comp-port-selector",
    section: "Components",
    group: "Route",
    title: "Port Selector & Swap Bar",
    description:
      "Keyboard-first UN/LOCODE port comboboxes with origin/destination swap and filtered voyage preview.",
    registryName: "port-selector",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/route/port-selector.tsx",
  },
  {
    id: "comp-trip-selector",
    section: "Components",
    group: "Schedule",
    title: "Trip Selector Bar",
    description:
      "Date and voyage selector with optional terminal Sync, Manifest Reconcile, seat availability badge, and past-trip guard.",
    registryName: "trip-selector-bar",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/schedule/trip-selector-bar.tsx",
  },
  {
    id: "comp-occupancy-barometer",
    section: "Components",
    group: "Schedule",
    title: "Occupancy Barometer",
    description:
      "Compact progress bar with status pill and 9-metric counter strip (Total, Available, Check-In, Boarded, Cancelled, Channels).",
    registryName: "occupancy-barometer",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/schedule/occupancy-barometer.tsx",
  },
  {
    id: "comp-voyage-card",
    section: "Components",
    group: "Schedule",
    title: "Voyage Card",
    description:
      "Density-aware sailing card with port-local times, cabin quota progress, multi-currency fares, and selection state.",
    registryName: "voyage-card",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/schedule/voyage-card.tsx",
  },
  {
    id: "comp-voyage-status-badge",
    section: "Components",
    group: "Schedule",
    title: "Voyage Status Badge",
    description:
      "Subtle and solid semantic status badges for the full sailing lifecycle.",
    registryName: "voyage-status-badge",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/schedule/voyage-status-badge.tsx",
  },
  {
    id: "comp-passport-mrz",
    section: "Components",
    group: "Passenger",
    title: "Passport MRZ Input",
    description:
      "1-swipe ICAO TD3 MRZ parser with live two-tier validity enforcement (6m 11d strict floor / 7m 16d NTL advisory).",
    registryName: "passport-mrz-input",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/passenger/passport-mrz-input.tsx",
  },
  {
    id: "comp-travel-clearance",
    section: "Components",
    group: "Passenger",
    title: "Travel Clearance Panel",
    description:
      "VoA/e-VoA advisory acknowledgment and supervisory visa exemption override with canonical exemption doc types.",
    registryName: "travel-clearance-panel",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/passenger/travel-clearance-panel.tsx",
  },
  {
    id: "comp-passenger-category",
    section: "Components",
    group: "Passenger",
    title: "Category Toggle",
    description:
      "Compact ToggleGroup for Adult, Child, Infant, FOC, and Senior passenger categories.",
    registryName: "passenger-category-toggle",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/passenger/passenger-category-toggle.tsx",
  },
  {
    id: "comp-fare-tax",
    section: "Components",
    group: "Ticketing",
    title: "Fare & Tax Breakdown",
    description:
      "Itemized multi-currency fare card with seaport taxes, passenger insurance, and TWA/ATWA return tax escrow.",
    registryName: "fare-tax-breakdown",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/ticketing/fare-tax-breakdown.tsx",
  },
  {
    id: "comp-boarding-pass",
    section: "Components",
    group: "Ticketing",
    title: "80mm Boarding Pass",
    description:
      "Monochrome-safe exact 80mm thermal ticket preview with deterministic QR code and isolated @media print styling.",
    registryName: "boarding-pass-80mm",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/ticketing/boarding-pass-80mm.tsx",
  },
  {
    id: "comp-thermal-receipt",
    section: "Components",
    group: "Ticketing",
    title: "80mm Payment Receipt",
    description:
      "Financial 80mm receipt decoupled from boarding passes with operator tax ID, tender split, e-invoice QR, and watermarks.",
    registryName: "thermal-receipt-80mm",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/ticketing/thermal-receipt-80mm.tsx",
  },
  {
    id: "comp-baggage-tag",
    section: "Components",
    group: "Ticketing",
    title: "Baggage Tag (58mm / 80mm)",
    description:
      "Monochrome-safe luggage tag with bold UN/LOCODE destination, piece count, weight, excess fee, QR, and tear-off claim stub.",
    registryName: "baggage-tag-label",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/ticketing/baggage-tag-label.tsx",
  },
  {
    id: "comp-gate-scan-hud",
    section: "Components",
    group: "Terminal",
    title: "Gate Scan HUD",
    description:
      "High-contrast autogate and gangway verdict card with supervisory override guard for blocked scans.",
    registryName: "gate-scan-hud",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/terminal/gate-scan-hud.tsx",
  },
  {
    id: "comp-sync-health-banner",
    section: "Components",
    group: "Terminal",
    title: "Sync Health Banner",
    description:
      "Overbooking capacity barrier and unsynced terminal boarding-pass alert with Resend All action.",
    registryName: "sync-health-banner",
    registryType: "registry:component",
    sourcePath: "packages/ui/src/components/ferry/terminal/sync-health-banner.tsx",
  },
] as const

export const STORY_SECTIONS: readonly StorySection[] = [
  "Overview",
  "Blocks",
  "Components",
]

export const DEFAULT_STORY_ID = "comp-port-selector"
