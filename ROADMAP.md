# ferry-ui Roadmap & Progress

Tracks shipped milestones, current registry inventory (**35 items**), and open follow-ups for `ferry-ui`.
Approved feature specifications live in [docs/designs/](./docs/designs/README.md).

- **Live Showcase:** [https://anan474.github.io/ferry-ui/](https://anan474.github.io/ferry-ui/)
- **Registry Manifest:** [https://anan474.github.io/ferry-ui/r/registry.json](https://anan474.github.io/ferry-ui/r/registry.json)
- **Last Deployed Commit:** `93ba708` on `master` (GitHub Actions run `51893518934`)

## Shipped Milestones

### Phase 1 — Foundation, Counter POS, TMSDC Prep & GitHub Pages (`bf3775a`, `c76f158`)

- **Foundation (`@ferry-ui/core` & rules):**
  - `ferry-tokens`, `ferry-core`, `ferry-fixtures`, `ferry-agent-rules`
- **Core Domain Components (`packages/ui/src/components/ferry/`):**
  - `port-selector`, `voyage-status-badge`, `voyage-card`, `trip-selector-bar`, `occupancy-barometer`
  - `passport-mrz-input`, `travel-clearance-panel`, `passenger-category-toggle`
  - `fare-tax-breakdown`, `boarding-pass-80mm`, `gate-scan-hud`, `sync-health-banner`
- **Workflow Blocks & Layouts:**
  - `checkin-desk`, `passenger-intake-panel`, `booking-workspace`, `print-manifest-dialog`
  - `terminal-app-shell`, `resource-data-table`
- **Infrastructure:**
  - Interactive showcase workbench (`apps/web`)
  - Automated GitHub Pages workflow ([.github/workflows/pages.yml](./.github/workflows/pages.yml))
  - Agent discovery & workflow tests (`apps/web/src/test/`)

### Phases 2–4 — Payments, Agent Ledger, Terminal Ops & Post-Build Pipeline (`93ba708`)

- **Payments, Receipts & DSR:**
  - `thermal-receipt-80mm`, `payment-tender-panel`, `dsr-summary-grid`
  - `voucher-concession-panel`, `post-payment-dialog`, `gateway-payment-dialog`
- **Advance Booking & Manifest:**
  - `agent-deposit-ledger-card`, `return-leg-matcher-dialog`, `manifest-import-dialog`
- **Terminal, Baggage & Ancillary:**
  - `baggage-tag-label`, `berth-timeline-board`, `pids-display-board`, `bunker-meter-form`
- **Registry & Verification:**
  - `scripts/postbuild-registry.mjs` import rewriter & validator chained into `pnpm registry:build`
  - `apps/web/src/test/phase2-4.test.tsx` (10 tests; full suite: 5 files / 21 tests passing)
  - EGM directory contract `README.md` baseline (31 files) and [2026-12-22_DRIFT_REPORT.md](./2026-12-22_DRIFT_REPORT.md)

## Open Follow-Ups

- [ ] Sync [apps/web/public/llms.txt](./apps/web/public/llms.txt) from 31 items to all **35** items in [registry.json](./registry.json) (add `voucher-concession-panel`, `post-payment-dialog`, `gateway-payment-dialog`, `manifest-import-dialog`).
- [ ] Run `/egm:egm-drift-report` to refresh [2026-12-22_DRIFT_REPORT.md](./2026-12-22_DRIFT_REPORT.md) after the 4 extra items added in `93ba708`.
- [ ] Address minor coverage note in `packages/ui/src/components/README.md` (enumerate exported sub-component symbols if desired).
- [ ] Upgrade GitHub Actions steps in [.github/workflows/pages.yml](./.github/workflows/pages.yml) to Node 24-compatible action versions when available (clears Node.js 20 deprecation annotation).

## Planned (Not Yet Specified)

Add upcoming phases and link each to its approved EGM spec in [docs/designs/](./docs/designs/README.md):

- *(Use `/egm:egm-brainstorm` → `/egm:egm-draft` → `/egm:egm-review` to design and approve the next phase.)*
