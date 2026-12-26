# fixtures

## Overview
Representative SEA cross-border passenger ferry mock fixtures used by the showcase workbench, tests, and consumer prototypes.

## Interface
- **Ports & Voyages**: `SAMPLE_PORTS`, `createSampleVoyages(currency?)`, `createSampleFareBreakdown(currency?)` [`index.ts`].
- **MRZ, Boarding & Gates**: `SAMPLE_MRZ_STRINGS` (`valid`, `subSixMonths`, `advisoryNtl`, `expired`), `SAMPLE_BOARDING_PASS`, `SAMPLE_GATE_SCANS` [`index.ts`].
- **POS & Check-In**: `SAMPLE_OCCUPANCY`, `SAMPLE_CHECKIN_RECORDS`, `SAMPLE_TRAVEL_CLEARANCES`, `SAMPLE_ADVANCE_BOOKING`, `SAMPLE_ADVANCE_BOOKING_PAX`, `SAMPLE_TERMINALS`, `SAMPLE_OPERATORS` [`index.ts`].
- **Payments & Shifts**: `SAMPLE_TENDERS`, `SAMPLE_RECEIPT`, `SAMPLE_SHIFT_SUMMARY` [`index.ts`].
- **Deposits & Returns**: `SAMPLE_DEPOSIT_ACCOUNT`, `SAMPLE_DEPOSIT_LEDGER`, `SAMPLE_RETURN_CANDIDATES` [`index.ts`].
- **Terminal Ops**: `SAMPLE_BERTHS`, `SAMPLE_BERTH_STAYS`, `SAMPLE_BUNKER_DRAFT`, `SAMPLE_BAGGAGE_TAG`, `SAMPLE_PIDS_ROWS` [`index.ts`].

## Invariants
- `SAMPLE_MRZ_STRINGS` are generated via `buildValidTD3` using `computeMrzCheckDigit` so all check digits are valid [`index.ts:buildValidTD3`].
- `createSampleVoyages` and `createSampleFareBreakdown` convert base MYR amounts using `CURRENCY_RATE_FROM_MYR` (`MYR: 1`, `SGD: 0.31`, `IDR: 3650`), rounding `IDR` to the nearest `1000` [`index.ts:convertFromMyr`].

## Side Effects
- None.

## Verification
- Run: `pnpm test`
