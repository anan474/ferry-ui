# schemas

## Overview
Framework-agnostic TypeScript domain schemas and enums for passenger ferry operations (ports, voyages, passengers, MRZ parsing, two-tier passport validity, fares, boarding passes, gate scans, check-in, advance bookings, payments, DSR/shifts, agent deposits, return leg matching, berths, bunkering, baggage tags, and PIDS).

## Interface
- **Core & Route**: `FerryDensity`, `CurrencyCode`, `Money`, `Port`, `VoyageStatus`, `CabinQuota`, `Voyage` [`index.ts`].
- **Passenger & Immigration**: `PassengerCategory`, `Passenger`, `MrzParseResult`, `PassportValidityTier`, `PassportExpiryOptions`, `PassportExpiryCheck`, `TravelClearanceType`, `VisaExemptionDocType`, `TravelClearanceState` [`index.ts`].
- **Fares, Ticketing & Gate**: `FareLineKind`, `FareLineItem`, `FareBreakdown`, `BoardingPass`, `GateScanVerdict`, `GateScanResult`, `BaggageTag` [`index.ts`].
- **POS, Check-In & Bookings**: `OccupancyMetrics`, `CheckinStatus`, `BookingChannel`, `TerminalSyncStatus`, `CheckinRecord`, `AdvanceBookingStatus`, `AdvanceBookingPaxRow`, `AdvanceBookingSummary`, `TenantTerminal`, `TenantOperator` [`index.ts`].
- **Payments & Shifts**: `PaymentTender`, `TenderAllocation`, `VoidRefundRequest`, `ThermalReceipt`, `DsrCurrencySummary`, `DsrCategoryRow`, `CashierShiftSummary` [`index.ts`].
- **Agent Deposits & Return Matching**: `DepositLedgerEntryKind`, `AgentDepositAccount`, `AgentDepositLedgerEntry`, `ReturnMatchMode`, `ReturnCandidateEligibility`, `ReturnCandidateLeg` [`index.ts`].
- **Terminal Operations**: `BerthDefinition`, `BerthStayStatus`, `BerthStay`, `BunkerFuelGrade`, `BunkerUnit`, `BunkerDeliveryDraft`, `PidsBoardMode`, `PidsRow` [`index.ts`].

## Invariants
- `Port.code` is an official UN/LOCODE (e.g. `"IDBTH"`, `"MYPTH"`, `"SGXHF"`), `countryCode` is ISO 3166-1 alpha-2, and `timezone` is an IANA timezone ID [`index.ts:Port`].
- `Passenger.nationality` is ISO 3166-1 alpha-3, and `dateOfBirth`/`documentExpiry` are ISO `YYYY-MM-DD` strings [`index.ts:Passenger`].
- Type-only module; contains zero runtime logic or framework imports [`index.ts`].

## Side Effects
- None.

## Verification
- Run: `pnpm --filter @ferry-ui/core typecheck`
